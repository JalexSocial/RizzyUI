import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mount, key, collect, wait } from './helpers/mountAlpine.mjs';

const { default: rzQuestionnaire } = await import('../src/js/lib/components/rzQuestionnaire.js');

function choice(name, value, type, shortcut) {
    return `<label data-slot="questionnaire-choice" data-questionnaire-choice data-type="${type}" data-unchecked="" data-shortcut="${shortcut}">
        <input type="${type}" data-questionnaire-answer name="${name}" data-name="${name}" value="${value}" aria-keyshortcuts="${shortcut}" />
        <span>${value}</span></label>`;
}

// Markup as RzQuestionnaire renders it (QuestionnaireInfo "Basic Usage", trimmed).
function html({ invalidRole = false } = {}) {
    const invalid = invalidRole ? ' aria-invalid="true" data-invalid="" data-invalid-server=""' : '';
    return `<form id="q" data-slot="questionnaire" novalidate x-data="rzQuestionnaire" data-shortcuts="letters">
    <div role="progressbar" aria-live="polite" aria-label="Questionnaire progress" aria-valuemin="1" data-questionnaire-progress data-format="Question {current} of {total}"></div>
    <fieldset id="role" tabindex="-1" data-questionnaire-item data-name="role" data-active="" data-status="unanswered" data-required=""${invalid}>
        <legend>What best describes your role?</legend>
        <p id="role-description" data-questionnaire-description>We'll tailor the examples.</p>
        ${choice('role', 'developer', 'radio', 'A')}${choice('role', 'designer', 'radio', 'B')}
        <p id="role-error" data-questionnaire-error hidden>Choose an answer to continue.</p>
    </fieldset>
    <fieldset id="stack" tabindex="-1" hidden inert data-questionnaire-item data-name="stack" data-status="unanswered" data-required="" data-multiple="">
        <legend>Which tools do you use?</legend>
        ${choice('stack', 'htmx', 'checkbox', 'A')}${choice('stack', 'alpine', 'checkbox', 'B')}
        <p id="stack-error" data-questionnaire-error hidden>Choose an answer to continue.</p>
    </fieldset>
    <fieldset id="wish" tabindex="-1" hidden inert data-questionnaire-item data-name="wish" data-status="unanswered">
        <legend>Anything else?</legend>
        <input type="text" id="wish-input" name="wish" data-name="wish" data-questionnaire-input data-questionnaire-answer data-empty="" />
    </fieldset>
    <div data-slot="questionnaire-actions">
        <button type="button" id="previous" data-questionnaire-action="previous" hidden>Previous</button>
        <button type="button" id="skip" data-questionnaire-action="skip" hidden>Skip</button>
        <button type="button" id="next" data-questionnaire-action="next">Next</button>
        <button type="submit" id="submit" data-questionnaire-action="submit" hidden>Submit</button>
    </div>
</form>`;
}

const $ = (id) => document.getElementById(id);
const visibleActions = (root) => [...root.querySelectorAll('[data-questionnaire-action]')].filter((b) => !b.hidden).map((b) => b.id);

test('shows one question at a time with progress, and only the actions that apply', async () => {
    const { root, data, destroy } = await mount('rzQuestionnaire', rzQuestionnaire, html());
    const progress = root.querySelector('[data-questionnaire-progress]');
    assert.equal(data.currentItem, 'role');
    assert.equal(progress.textContent, 'Question 1 of 3');
    assert.equal(progress.getAttribute('aria-valuenow'), '1');
    assert.equal(progress.getAttribute('aria-valuemax'), '3');
    assert.equal($('stack').hidden, true);
    assert.equal($('stack').inert, true);
    assert.deepEqual(visibleActions(root), ['next']);
    assert.equal($('role').getAttribute('aria-describedby'), 'role-description');
    destroy();
});

test('Next on an unanswered required question shows the error and stays', async () => {
    const { root, data, destroy } = await mount('rzQuestionnaire', rzQuestionnaire, html());
    $('next').click();
    assert.equal(data.currentItem, 'role');
    assert.equal($('role-error').hidden, false);
    assert.equal($('role-error').getAttribute('role'), 'alert');
    assert.equal($('role').getAttribute('aria-invalid'), 'true');
    assert.equal($('role').getAttribute('aria-describedby'), 'role-description role-error');

    root.querySelector('input[value="designer"]').click();
    assert.equal($('role-error').hidden, true, 'answering clears the error');
    destroy();
});

test('letter shortcuts pick an answer, Enter on a chosen answer continues and focus moves to the new question', async () => {
    const { root, data, destroy } = await mount('rzQuestionnaire', rzQuestionnaire, html());
    const changes = collect(root, 'rz:questionnaire:item-change');
    const first = root.querySelector('input[value="developer"]');
    first.focus();
    key(first, 'b');
    const designer = root.querySelector('input[value="designer"]');
    assert.equal(designer.checked, true);
    key(designer, 'Enter');
    assert.equal(data.currentItem, 'stack');
    assert.equal(document.activeElement?.id, 'stack');
    assert.deepEqual(changes, [{ id: 'q', item: 'stack', index: 1, total: 3 }]);
    assert.deepEqual(visibleActions(root), ['previous', 'next']);
    destroy();
});

test('ArrowLeft goes back; ArrowRight goes forward only once the question is answered', async () => {
    const { root, data, destroy } = await mount('rzQuestionnaire', rzQuestionnaire, html());
    root.querySelector('input[value="developer"]').click();
    $('next').click();
    const htmx = root.querySelector('input[value="htmx"]');
    htmx.focus();
    key(htmx, 'ArrowRight');
    assert.equal(data.currentItem, 'stack', 'unanswered: ArrowRight does nothing');
    htmx.click();
    key(htmx, 'ArrowRight');
    assert.equal(data.currentItem, 'wish');
    key($('wish'), 'ArrowLeft');
    assert.equal(data.currentItem, 'stack');
    destroy();
});

test('Skip leaves an optional answer out of the submission; Submit jumps back to the first unanswered question', async () => {
    const { root, data, destroy } = await mount('rzQuestionnaire', rzQuestionnaire, html());
    let submitted = null;
    root.addEventListener('submit', (event) => {
        if (!event.defaultPrevented) submitted = new FormData(root);
        event.preventDefault();
    });

    data.goTo(2);
    $('wish-input').value = 'Docs';
    $('wish-input').dispatchEvent(new Event('input', { bubbles: true }));
    root.requestSubmit($('submit'));
    assert.equal(submitted, null, 'required questions are unanswered');
    assert.equal(data.currentItem, 'role');

    root.querySelector('input[value="developer"]').click();
    $('next').click();
    root.querySelector('input[value="alpine"]').click();
    $('next').click();
    assert.deepEqual(visibleActions(root), ['previous', 'skip', 'submit']);
    $('skip').click();
    await wait(10);
    assert.ok(submitted, 'skipping the last question submits');
    assert.equal(submitted.get('role'), 'developer');
    assert.deepEqual(submitted.getAll('stack'), ['alpine']);
    assert.equal(submitted.has('wish'), false);
    destroy();
});

test('a server-side error holds the question until its answer changes', async () => {
    const { root, data, destroy } = await mount('rzQuestionnaire', rzQuestionnaire, html({ invalidRole: true }));
    root.querySelector('input[value="developer"]').checked = true;
    $('next').click();
    assert.equal(data.currentItem, 'role');
    root.querySelector('input[value="designer"]').click();
    $('next').click();
    assert.equal(data.currentItem, 'stack');
    destroy();
});
