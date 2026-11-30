## Forms and native state transport

RizzyUI forms work without script: a form posts the values of its successful native controls and the
server binds them with ASP.NET Core model binding. Client behavior improves the experience but never
replaces native submission. This file states how form-participating components name, carry and submit
their values.

---

### 1. Field names (D-28)

- A component bound with `For="@(() => Model.Country)"` MUST post the **full model path**
  (`Model.Country`), as Blazor's own inputs do. `RzFieldNames` computes it with the framework formatter.
- An explicit `Name` parameter overrides the computed name. Use it for prefixed contexts the helper
  cannot see (an `EditForm` field prefix) and to bind bare names (`Name="Country"`).
- The component's `id` follows D-26: a caller id is adopted and `<label for>` / `aria-*` references
  derive from it.
- Indexed and nested paths (`Model.Items[2].Name`) post as the binder expects.

### 2. Successful native controls

- Values reach the server through **named native controls**: `<input>`, `<select>`, `<textarea>`, or
  hidden inputs the component keeps in step. A semantic event (`rz:combobox:change`) does not submit
  anything.
- **Disabled** state uses the native `disabled` attribute, which removes the field from submission.
  Components that represent "off" by not posting (`RzToggle` with `Name`/`Value`) enable their hidden
  input only while on.
- **Repeated names** carry multiple values (`RzCheckboxGroup`, multiple-date `RzCalendarProvider`).
- **Unchecked** checkboxes post nothing; model binders treat that as `false`.
- A component that edits a value MUST raise the native events a form or `hx-trigger` relies on
  (`input`/`change`) on a successful control, or document the semantic event to use instead.

### 3. Buttons inside forms

- A component's own trigger buttons render `type="button"`. With `AsChild`, a trigger (any
  `*Trigger` component, and `CarouselPrevious`/`CarouselNext`) gives a `<button>` or `RzButton` child
  `type="button"` when the child declares no type, so opening a popover, dialog or menu inside a form
  never submits it (CAC-F2). An explicit `type` on the child wins (D-20).
- `DialogClose`, `SheetClose`, `AlertDialogAction` and `AlertDialogCancel` keep the native default with
  `AsChild`, because a form inside a dialog may submit through them; set `type="button"` on the child when
  it must not submit.
- `RzButton` renders no `type`; inside a form it is a submit button, as a native `<button>` is.

### 4. RzCalendarProvider (D-32, CAC-D2)

- `Name` posts the date for single selection (`yyyy-MM-dd`) and repeated values for multiple selection;
  `StartName` and `EndName` post a range. The server renders the fields, and the provider keeps them in
  step on the client.
- A bubbling `change` is raised on the provider when the value is complete (a complete or cleared range),
  so `hx-trigger="change"` works without script.
- **Nested providers are independent**: each posts only its own fields, also when the inner calendar is
  in a popover (`composition.ts`).

### 5. RzDataTable state (D-22, D-23, D-31)

- The application owns the data (D-23): serialize DTOs or projections filtered for the user, never
  entities.
- With `StateInputName` the table keeps one hidden input with versioned JSON state (sorting, pagination,
  column filters and visibility; selection only with `IncludeSelectionInState`). The typed model binder
  reads it as `RzDataTableState`; `TableRequestModel` is deprecated.
- Two tables on one page use different input names.

### 6. x-model

`x-model` is accepted only by components that hold a model value (form inputs, input-group inputs,
`CommandInput`, `RzColorSwatch`); elsewhere it throws (D-27). Accepting it does not by itself prove
two-way propagation: test it in both runtimes. In the CSP runtime `x-model` cannot target a nested
property path (`x-model="a.b"` compiles to an assignment); use `x-syncprop` or an input handler.

### 7. What to test

| Capability | Test |
|---|---|
| Field name and id | bUnit: rendered `name` for model path, `Name` override, indexed path; `id` and `for` agree |
| Native submission | Browser: `new FormData(form)` after a real interaction, and a real POST (`/_tests/composition/echo`) |
| Disabled / off state | Browser or bUnit: the field is absent from `FormData` |
| Native events | Browser: `change`/`input` reach a listener on the form |
| Model binding | .NET: the server-observed model after a POST |
| Buttons | bUnit: trigger children have `type="button"`; browser: opening a popover in a form does not navigate |
