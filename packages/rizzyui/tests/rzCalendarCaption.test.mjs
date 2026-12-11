import assert from 'node:assert/strict';
import { test } from 'node:test';
import './helpers/mountAlpine.mjs';

const { default: rzCalendar } = await import('../src/js/lib/components/rzCalendar.js');

const styles = { dropdowns: 'row', dropdownRoot: 'frame', dropdown: 'list', captionLabel: 'label' };
const short = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// The header vanilla-calendar-pro renders, and an instance whose set() moves it to another month, as the library does.
function setup(layout, { dateMin = '2024-03-15', dateMax = '2026-06-30', columns = 1 } = {}) {
    const main = document.createElement('div');
    main.innerHTML = Array.from({ length: columns }, () => '<div data-vc="column"><div data-vc="header"><div data-vc-header="content">'
        + '<button data-vc="month">December</button><button data-vc="year">2025</button></div></div></div>').join('');
    document.body.append(main);

    const self = {
        context: {
            mainElement: main,
            selectedMonth: 11,
            selectedYear: 2025,
            dateMin,
            dateMax,
            locale: { months: { short, long: short.map(m => `${m}.`) } },
        },
        calls: [],
        set(options, reset) {
            this.calls.push({ options, reset });
            this.context.selectedMonth = options.selectedMonth;
            this.context.selectedYear = options.selectedYear;
        },
    };

    const component = rzCalendar();
    component.$el = main;
    component.caption = { layout, monthLabel: 'Choose the month', yearLabel: 'Choose the year', styles };
    component.renderCaptionDropdowns(self);
    const events = [];
    main.addEventListener('rz:calendar:click-month', e => events.push(['month', e.detail.month, e.detail.year]));
    main.addEventListener('rz:calendar:click-year', e => events.push(['year', e.detail.month, e.detail.year]));
    return { component, self, main, events, remove: () => main.remove() };
}

const selects = main => [...main.querySelectorAll('select')];
const labels = main => [...main.querySelectorAll('[data-slot="caption-label"] > span')].map(s => s.textContent);

test('a dropdown caption replaces the month and year labels with named lists over visible labels', () => {
    const { main, remove } = setup('dropdown');
    const [month, year] = selects(main);

    assert.equal(main.querySelector('[data-vc="month"]').hidden, true);
    assert.equal(main.querySelector('[data-vc="year"]').hidden, true);
    assert.equal(month.getAttribute('aria-label'), 'Choose the month');
    assert.equal(year.getAttribute('aria-label'), 'Choose the year');
    assert.equal(month.className, 'list');
    assert.equal(month.parentElement.className, 'frame');
    assert.equal(main.querySelector('[data-slot="dropdowns"]').className, 'row');
    assert.equal(main.querySelector('[data-slot="caption-label"]').getAttribute('aria-hidden'), 'true');
    assert.equal(month.value, '11');
    assert.equal(year.value, '2025');
    assert.deepEqual(labels(main), ['Dec', '2025']);
    remove();
});

test('the lists offer only the months and years between the min and max dates', () => {
    const { main, remove } = setup('dropdown');
    const [month, year] = selects(main);

    assert.deepEqual([...year.options].map(o => o.value), ['2024', '2025', '2026']);
    assert.equal(month.options.length, 12);
    assert.equal([...month.options].some(o => o.disabled), false);
    remove();
});

test('choosing a year moves the calendar, keeps the month within range and reports the change', () => {
    const { main, self, events, remove } = setup('dropdown');
    const [, year] = selects(main);

    year.value = '2026';
    year.dispatchEvent(new Event('change'));

    // December 2026 is past the max date (June 2026), so the calendar shows June.
    assert.deepEqual(self.calls[0].options, { selectedMonth: 5, selectedYear: 2026 });
    assert.equal(self.calls[0].reset.dates, false);
    assert.deepEqual(events, [['year', 5, 2026]]);
    assert.deepEqual(labels(main), ['Jun', '2026']);
    const [month] = selects(main);
    assert.deepEqual([...month.options].filter(o => o.disabled).map(o => o.value), ['6', '7', '8', '9', '10', '11']);
    remove();
});

test('choosing a month moves the calendar to it', () => {
    const { main, self, events, remove } = setup('dropdown');
    const [month] = selects(main);

    month.value = '3';
    month.dispatchEvent(new Event('change'));

    assert.deepEqual(self.calls[0].options, { selectedMonth: 3, selectedYear: 2025 });
    assert.deepEqual(events, [['month', 3, 2025]]);
    assert.deepEqual(labels(main), ['Apr', '2025']);
    remove();
});

test('the arrows keep the lists in step with the month shown', () => {
    const { component, self, main, remove } = setup('dropdown');
    self.context.selectedMonth = 0;
    self.context.selectedYear = 2026;

    component.syncCaptionDropdowns(self);

    assert.deepEqual(selects(main).map(s => s.value), ['0', '2026']);
    assert.deepEqual(labels(main), ['Jan', '2026']);
    remove();
});

test('dropdown-months keeps the year as a label, and dropdown-years keeps the month', () => {
    const months = setup('dropdown-months');
    assert.deepEqual(selects(months.main).map(s => s.dataset.rzCalendarDropdown), ['month']);
    assert.equal(months.main.querySelector('[data-vc="year"]').hidden, false);
    assert.equal(months.main.querySelector('[data-slot="dropdowns"] > :last-child').dataset.vc, 'year');
    months.remove();

    const years = setup('dropdown-years');
    assert.deepEqual(selects(years.main).map(s => s.dataset.rzCalendarDropdown), ['year']);
    assert.equal(years.main.querySelector('[data-vc="month"]').hidden, false);
    assert.equal(years.main.querySelector('[data-slot="dropdowns"] > :first-child').dataset.vc, 'month');
    years.remove();
});

test('rendering again after the library rebuilt nothing adds no second row', () => {
    const { component, self, main, remove } = setup('dropdown');
    component.renderCaptionDropdowns(self);
    assert.equal(main.querySelectorAll('[data-slot="dropdowns"]').length, 1);
    remove();
});

test('a calendar showing several months gets dropdowns in each month, each showing its own month', () => {
    const { main, remove } = setup('dropdown', { columns: 2 });
    const [month1, year1, month2, year2] = selects(main);

    assert.equal(main.querySelectorAll('[data-slot="dropdowns"]').length, 2);
    assert.deepEqual([month1.value, year1.value, month2.value, year2.value], ['11', '2025', '0', '2026']);
    assert.deepEqual(labels(main), ['Dec', '2025', 'Jan', '2026']);
    remove();
});

test('choosing a month in a later column moves the calendar so that column shows it', () => {
    const { self, main, events, remove } = setup('dropdown', { columns: 2 });
    const month2 = selects(main)[2];

    month2.value = '2';
    month2.dispatchEvent(new Event('change'));

    assert.deepEqual(self.calls.at(-1).options, { selectedMonth: 1, selectedYear: 2026 });
    assert.deepEqual(labels(main), ['Feb', '2026', 'Mar', '2026']);
    assert.deepEqual(events, [['month', 1, 2026]]);
    remove();
});

test('with several months, the last month shown stays within the max date', () => {
    const { self, main, remove } = setup('dropdown', { columns: 2 });
    const year1 = selects(main)[1];

    year1.value = '2026';
    year1.dispatchEvent(new Event('change'));

    // December 2026 would show January 2027 beside it, past the June 2026 max: the calendar stops at May and June.
    assert.deepEqual(self.calls.at(-1).options, { selectedMonth: 4, selectedYear: 2026 });
    assert.deepEqual(labels(main), ['May', '2026', 'Jun', '2026']);
    remove();
});
