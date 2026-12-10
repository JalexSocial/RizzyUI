// Table <- shadcn table. RzTable's base slot is the scrolling container and its Table slot the <table>. Hoverable,
// selection, borders and fixed headers are RizzyUI's own variants on top of shadcn's classes.
import { styled } from './helpers.mjs';

const dir = 'DataTable/RzTable';
const flag = (owner, property, values) => ({
    accessor: `c => ((${owner})c).${property}`,
    type: 'bool',
    values,
});

export default [
    styled(dir, 'RzTable', { literal: 'cn-table-container' }, {
        description: 'the table',
        slotSpecs: { Table: { literal: 'cn-table' } },
        variants: [
            flag('IHasTableStylingProperties', 'Border', { true: { classes: 'rounded-lg border' } }),
            flag('IHasTableStylingProperties', 'FixedHeader', { true: { classes: 'relative overflow-y-auto' } }),
        ],
    }),
    styled(dir, 'TableHeader', { literal: 'cn-table-header' }, {
        description: 'the table header',
        variants: [flag('IHasTableHeaderStylingProperties', 'FixedHeader', { true: { classes: 'sticky top-0 z-10 bg-card' } })],
    }),
    styled(dir, 'TableBody', { literal: 'cn-table-body' }, { description: 'the table body' }),
    styled(dir, 'TableFooter', { literal: 'cn-table-footer' }, {
        description: 'the table footer',
        variants: [flag('IHasTableFooterStylingProperties', 'FixedHeader', { true: { classes: 'sticky bottom-0 z-10' } })],
    }),
    styled(dir, 'TableRow', { literal: 'cn-table-row' }, {
        description: 'a table row',
        variants: [
            flag('IHasTableRowStylingProperties', 'Hoverable', { false: { classes: 'hover:bg-transparent' } }),
            flag('IHasTableRowStylingProperties', 'IsSelected', { true: { classes: 'bg-muted hover:bg-muted' } }),
        ],
    }),
    styled(dir, 'TableHeaderCell', { literal: 'cn-table-head' }, {
        description: 'a table header cell',
        slotSpecs: { TitleSpan: { structure: 'flex-grow' } },
    }),
    styled(dir, 'TableCell', { literal: 'cn-table-cell' }, { description: 'a table cell' }),
    styled(dir, 'TableCaption', { literal: 'cn-table-caption' }, { description: 'the table caption' }),
];
