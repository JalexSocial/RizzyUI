import {
    createTable,
    getCoreRowModel,
    getFilteredRowModel,
    getSortedRowModel,
    getPaginationRowModel,
    functionalUpdate,
} from '@tanstack/table-core';
import { flex } from '../directives/flexrender.js';

const selectionInputSelector = 'input[data-rz-datatable-row-select][data-row-id]';

function readJsonConfig(rootEl) {
    const configId = rootEl?.dataset?.configId;
    if (!configId) {
        throw new Error('[RizzyUI] rzDataTable requires data-config-id on the alpine host.');
    }

    const scriptEl = document.getElementById(configId);
    if (!scriptEl) {
        throw new Error(`[RizzyUI] rzDataTable config script '${configId}' was not found.`);
    }

    return JSON.parse(scriptEl.textContent || '{}');
}

function getSegmentValue(source, segment) {
    if (source === null || source === undefined) {
        return undefined;
    }

    if (typeof source !== 'object') {
        return undefined;
    }

    if (Object.prototype.hasOwnProperty.call(source, segment)) {
        return source[segment];
    }

    const camelCaseSegment = segment.length > 0
        ? segment.charAt(0).toLowerCase() + segment.slice(1)
        : segment;

    if (Object.prototype.hasOwnProperty.call(source, camelCaseSegment)) {
        return source[camelCaseSegment];
    }

    return undefined;
}

function getByPath(source, path) {
    if (!path) {
        return undefined;
    }

    const segments = path.split('.');
    let current = source;

    for (const segment of segments) {
        current = getSegmentValue(current, segment);
        if (current === undefined) {
            return undefined;
        }
    }

    return current;
}

function normalizeColumns(columns) {
    return (columns || []).map(column => {
        const normalized = {
            ...column,
        };

        if (Array.isArray(column.columns) && column.columns.length > 0) {
            normalized.columns = normalizeColumns(column.columns);
        }

        if (column.accessorKey) {
            normalized.accessorFn = row => getByPath(row, column.accessorKey);
        }

        if (column.cell === 'rowSelection') {
            normalized.cell = cellContext => {
                const row = cellContext.row;
                const isChecked = row.getIsSelected();
                const canSelect = row.getCanSelect?.() !== false;
                const rowId = escapeAttribute(row.id);
                const label = escapeAttribute(formatSelectRowLabel(row.id));
                const checked = isChecked ? ' checked' : '';
                const disabled = canSelect ? '' : ' disabled';

                return flex.html(`<input type="checkbox" data-rz-datatable-row-select data-row-id="${rowId}" aria-label="${label}" aria-checked="${isChecked ? 'true' : 'false'}"${checked}${disabled} />`);
            };
        } else if (!column.cell) {
            normalized.cell = cellContext => flex.text(cellContext.getValue?.() ?? '');
        }

        if (typeof normalized.header === 'string') {
            const headerText = normalized.header;
            normalized.header = () => flex.text(headerText);
        }

        if (typeof normalized.footer === 'string') {
            const footerText = normalized.footer;
            normalized.footer = () => flex.text(footerText);
        }

        return normalized;
    });
}

function escapeAttribute(value) {
    return String(value ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
}

function formatSelectRowLabel(rowId) {
    return `Select row ${String(rowId ?? '')}`.trim();
}

function buildRowModelGetters(pipeline) {
    const registry = {
        getCoreRowModel,
        getFilteredRowModel,
        getSortedRowModel,
        getPaginationRowModel,
    };

    const result = {};
    for (const key of [pipeline?.core, pipeline?.filtered, pipeline?.sorted, pipeline?.paginated]) {
        if (key && registry[key]) {
            result[key] = registry[key]();
        }
    }

    return result;
}

function normalizeInitialState(initialState) {
    return {
        sorting: initialState?.sorting || [],
        pagination: initialState?.pagination || { pageIndex: 0, pageSize: 10 },
        columnVisibility: initialState?.columnVisibility || {},
        columnFilters: initialState?.columnFilters || [],
        globalFilter: initialState?.globalFilter,
        rowSelection: initialState?.rowSelection || {},
        columnPinning: initialState?.columnPinning || { left: [], right: [] },
    };
}

function normalizeStatePayload(state, componentId, table) {
    const selectedRows = table.getSelectedRowModel().rows;
    const visibleColumns = table.getVisibleLeafColumns?.() || [];
    const allColumns = table.getAllLeafColumns?.() || [];

    return {
        componentId,
        sorting: state.sorting || [],
        pagination: state.pagination || null,
        globalFilter: state.globalFilter,
        columnFilters: state.columnFilters || [],
        rowSelection: state.rowSelection || {},
        columnVisibility: state.columnVisibility || {},
        selectedRowCount: selectedRows.length,
        selectedRowIds: selectedRows.map(row => String(row.id)),
        visibleColumnIds: visibleColumns.map(column => String(column.id)),
        visibleColumnCount: visibleColumns.length,
        columnCount: allColumns.length,
    };
}

/**
 * Writes the table state into its StateInputName input as versioned JSON (decision D-31, SF-001), the
 * format RzDataTableState reads on the server. Selection only when the input asks for it.
 * @param {HTMLElement} root The component root.
 * @param {object} state The TanStack state.
 */
function writeStateInput(root, state) {
    const input = typeof root?.querySelector === 'function' ? root.querySelector(':scope > input[data-datatable-state]') : null;
    if (!input) {
        return;
    }

    const value = {
        v: 1,
        sorting: (state.sorting || []).map(entry => ({ id: String(entry.id), desc: Boolean(entry.desc) })),
        pagination: state.pagination ? { pageIndex: state.pagination.pageIndex ?? 0, pageSize: state.pagination.pageSize ?? 10 } : undefined,
        columnFilters: (state.columnFilters || []).map(entry => ({ id: String(entry.id), value: entry.value })),
        globalFilter: state.globalFilter ? String(state.globalFilter) : undefined,
        columnVisibility: state.columnVisibility || {},
    };
    if (input.dataset.includeSelection === 'true') {
        value.rowSelection = state.rowSelection || {};
    }
    input.value = JSON.stringify(value);
}

function stateSliceChanged(previous, next, key) {
    if (!previous) {
        return false;
    }

    return JSON.stringify(previous[key]) !== JSON.stringify(next[key]);
}

function normalizePaginationSummary(component, pagination) {
    if (!pagination) {
        return 'Page changed.';
    }

    const pageNumber = (pagination.pageIndex ?? 0) + 1;
    const pageCount = component.pagination?.pageCount ?? 0;
    const totalRows = component.pagination?.totalRows ?? 0;
    const startRow = component.pagination?.startRow ?? 0;
    const endRow = component.pagination?.endRow ?? 0;

    if (totalRows === 0) {
        return `Page ${pageNumber} of ${pageCount}. No rows to display.`;
    }

    return `Page ${pageNumber} of ${pageCount}. Showing rows ${startRow} to ${endRow} of ${totalRows}.`;
}

function normalizeSortSummary(sorting) {
    if (!sorting || sorting.length === 0) {
        return 'Sorting cleared.';
    }

    const firstSort = sorting[0];
    const direction = firstSort.desc ? 'descending' : 'ascending';
    const suffix = sorting.length > 1 ? `, then ${sorting.length - 1} additional sort ${sorting.length === 2 ? 'column' : 'columns'}` : '';

    return `Sorted by ${firstSort.id} ${direction}${suffix}.`;
}

function normalizeFilterSummary(component, payload) {
    const totalRows = component.pagination?.totalRows ?? component.rows.length;
    const hasGlobalFilter = payload.globalFilter !== undefined && payload.globalFilter !== null && String(payload.globalFilter) !== '';
    const filterCount = payload.columnFilters?.length || 0;

    if (!hasGlobalFilter && filterCount === 0) {
        return `Filters cleared. ${totalRows} rows available.`;
    }

    return `Filters applied. ${totalRows} rows match.`;
}

function normalizeSelectionSummary(payload) {
    const count = payload.selectedRowCount || 0;

    return `${count} ${count === 1 ? 'row' : 'rows'} selected.`;
}

function normalizeColumnVisibilitySummary(payload) {
    return `${payload.visibleColumnCount} of ${payload.columnCount} columns visible.`;
}

function normalizeRowIdValue(value, rowIdPath, index) {
    if (value === null || value === undefined || value === '') {
        throw new Error(`[RizzyUI] rzDataTable could not resolve a stable non-empty row id for row at index ${index} using path '${rowIdPath}'.`);
    }

    return String(value);
}

function validateRowIds(data, rowIdPath) {
    if (!rowIdPath || typeof rowIdPath !== 'string') {
        throw new Error('[RizzyUI] rzDataTable requires rowStructure.rowIdPath to resolve a stable row id for every row.');
    }

    const seen = new Map();

    for (let index = 0; index < data.length; index++) {
        const originalRow = data[index];
        const rawValue = getByPath(originalRow, rowIdPath);
        const normalizedId = normalizeRowIdValue(rawValue, rowIdPath, index);

        if (seen.has(normalizedId)) {
            const firstIndex = seen.get(normalizedId);
            throw new Error(`[RizzyUI] rzDataTable resolved duplicate row id '${normalizedId}' for rows at indexes ${firstIndex} and ${index} using path '${rowIdPath}'. Row ids must be unique.`);
        }

        seen.set(normalizedId, index);
    }
}

function buildHeaderGroups(table) {
    const groups = table?.getHeaderGroups?.() || [];

    return groups.map(group => ({
        id: group.id,
        headers: [...group.headers],
    }));
}

function buildRows(table) {
    const rows = table?.getRowModel?.().rows || [];

    return rows.map(row => ({
        id: row.id,
        row,
        cells: [...row.getVisibleCells()],
    }));
}

function buildFooterGroups(table) {
    const groups = table?.getFooterGroups?.() || [];

    return groups.map(group => ({
        id: group.id,
        headers: [...group.headers],
    }));
}

function createEmptyPaginationState() {
    return {
        pageIndex: 0,
        pageSize: 10,
        pageCount: 0,
        canPreviousPage: false,
        canNextPage: false,
        totalRows: 0,
        startRow: 0,
        endRow: 0,
    };
}

function buildPaginationItems(pageIndex, pageCount) {
    if (pageCount <= 0) {
        return [];
    }

    if (pageCount <= 7) {
        return Array.from({ length: pageCount }, (_, index) => ({
            kind: 'page',
            id: `page-${index}`,
            pageIndex: index,
            label: String(index + 1),
            isActive: index === pageIndex,
        }));
    }

    const includedPages = new Set([
        0,
        1,
        pageCount - 2,
        pageCount - 1,
        pageIndex - 1,
        pageIndex,
        pageIndex + 1,
    ]);

    const normalizedPages = [...includedPages]
        .filter(x => x >= 0 && x < pageCount)
        .sort((a, b) => a - b);

    const items = [];
    let previousPage = null;

    for (const page of normalizedPages) {
        if (previousPage !== null && page - previousPage > 1) {
            items.push({
                kind: 'ellipsis',
                id: `ellipsis-${previousPage}-${page}`,
            });
        }

        items.push({
            kind: 'page',
            id: `page-${page}`,
            pageIndex: page,
            label: String(page + 1),
            isActive: page === pageIndex,
        });

        previousPage = page;
    }

    return items;
}


function resolveSortDirection(component, header) {
    if (!header?.column) {
        return false;
    }

    // Read a reactive value so Alpine re-evaluates sort helper expressions when table state changes.
    // This keeps bindings like x-show="sort.direction(header) === 'asc'" in sync.
    // eslint-disable-next-line no-unused-expressions
    component._stateVersion;

    const columnId = header.column.id;
    const sorting = component.table?.getState?.()?.sorting || [];
    const entry = sorting.find(x => x?.id === columnId);

    if (!entry) {
        return false;
    }

    return entry.desc ? 'desc' : 'asc';
}


function touchReactiveState(component) {
    // eslint-disable-next-line no-unused-expressions
    component._stateVersion;
}

function createSortApi(component) {
    return {
        can: header => {
            touchReactiveState(component);
            return !!header?.column?.getCanSort?.();
        },

        direction: header => resolveSortDirection(component, header),

        isSorted: header => resolveSortDirection(component, header) !== false,

        toggle: header => {
            if (!header?.column?.getCanSort?.()) {
                return;
            }

            header.column.toggleSorting();
        },

        ariaSort: header => {
            const value = resolveSortDirection(component, header);

            if (value === 'asc') {
                return 'ascending';
            }

            if (value === 'desc') {
                return 'descending';
            }

            return 'none';
        },

        /**
         * The column's display name: its header when that is a string, otherwise its id. Names an
         * icon-only sort toggle (a toggle with a visible label is named by it, SF-053).
         */
        columnName: header => {
            const column = header?.column;
            const title = column?.columnDef?.header;
            return typeof title === 'string' && title ? title : (column?.id ?? '');
        },

        nextLabel: header => {
            if (!header?.column?.getCanSort?.()) {
                return 'Sorting unavailable';
            }

            const value = resolveSortDirection(component, header);
            const enableSortingRemoval = component.table?.options?.enableSortingRemoval !== false;

            if (value === 'asc') {
                return 'Sort descending';
            }

            if (value === 'desc') {
                return enableSortingRemoval ? 'Clear sort' : 'Sort ascending';
            }

            return 'Sort ascending';
        },
    };
}
function createSelectionApi(component) {
    return {
        canSelect: row => {
            touchReactiveState(component);
            return row?.getCanSelect?.() !== false;
        },

        isSelected: row => {
            touchReactiveState(component);
            return !!row?.getIsSelected?.();
        },

        isSomeSelected: row => {
            touchReactiveState(component);
            return !!row?.getIsSomeSelected?.();
        },

        setRowSelected: (row, value) => {
            if (row?.getCanSelect?.() === false) {
                return;
            }

            row?.toggleSelected?.(!!value);
        },

        setRowSelectedById: (rowId, value) => {
            const row = component.table?.getRow?.(String(rowId));

            if (row?.getCanSelect?.() === false) {
                return;
            }

            row?.toggleSelected?.(!!value);
        },

        toggleRow: row => {
            if (row?.getCanSelect?.() === false) {
                return;
            }

            row?.toggleSelected?.();
        },

        allRowsSelected: () => {
            touchReactiveState(component);
            return !!component.table?.getIsAllRowsSelected?.();
        },

        someRowsSelected: () => {
            touchReactiveState(component);
            return !!component.table?.getIsSomeRowsSelected?.();
        },

        setAllRows: value => {
            component.table?.toggleAllRowsSelected?.(!!value);
        },

        toggleAllRows: () => {
            component.table?.toggleAllRowsSelected?.();
        },

        allPageRowsSelected: () => {
            touchReactiveState(component);
            return !!component.table?.getIsAllPageRowsSelected?.();
        },

        somePageRowsSelected: () => {
            touchReactiveState(component);
            return !!component.table?.getIsSomePageRowsSelected?.();
        },

        setAllPageRows: value => {
            component.table?.toggleAllPageRowsSelected?.(!!value);
        },

        toggleAllPageRows: () => {
            component.table?.toggleAllPageRowsSelected?.();
        },
    };
}


function createPaginationApi(component) {
    return {
        ...createEmptyPaginationState(),
        items: [],

        previousPage() {
            if (!component.table || !component.table.getCanPreviousPage()) {
                return;
            }

            component.table.previousPage();
        },

        nextPage() {
            if (!component.table || !component.table.getCanNextPage()) {
                return;
            }

            component.table.nextPage();
        },

        firstPage() {
            if (!component.table || !component.table.getCanPreviousPage()) {
                return;
            }

            component.table.firstPage();
        },

        lastPage() {
            if (!component.table || !component.table.getCanNextPage()) {
                return;
            }

            component.table.lastPage();
        },

        setPageIndex(index) {
            if (!component.table) {
                return;
            }

            const parsedIndex = Number(index);
            if (!Number.isInteger(parsedIndex) || parsedIndex < 0) {
                return;
            }

            component.table.setPageIndex(parsedIndex);
        },

        setPageSize(size) {
            if (!component.table) {
                return;
            }

            const parsedSize = Number(size);
            if (!Number.isInteger(parsedSize) || parsedSize <= 0) {
                return;
            }

            component.table.setPageSize(parsedSize);
        },
    };
}

function createFilterApi(component) {
    return {
        globalFilter: '',

        setGlobalFilter(value) {
            if (!component.table) {
                return;
            }

            component.table.setGlobalFilter(value);
        },
    };
}

function createColumnsApi(component) {
    return {
        all: [],
        leaf: [],
        visibleLeaf: [],
        columnVisibility: {},

        getColumn(id) {
            return component.table?.getColumn?.(id);
        },

        getAllColumns() {
            touchReactiveState(component);
            return this.all;
        },

        getAllLeafColumns() {
            touchReactiveState(component);
            return this.leaf;
        },

        getVisibleLeafColumns() {
            touchReactiveState(component);
            return this.visibleLeaf;
        },

        setColumnVisibility(updater) {
            component.table?.setColumnVisibility?.(updater);
        },

        resetColumnVisibility() {
            component.table?.resetColumnVisibility?.();
        },

        toggleAllColumnsVisible(value) {
            component.table?.toggleAllColumnsVisible?.(value);
        },

        getIsAllColumnsVisible() {
            touchReactiveState(component);
            return !!component.table?.getIsAllColumnsVisible?.();
        },

        getIsSomeColumnsVisible() {
            touchReactiveState(component);
            return !!component.table?.getIsSomeColumnsVisible?.();
        },

        getCanHide(column) {
            touchReactiveState(component);
            return !!column?.getCanHide?.();
        },

        getIsVisible(column) {
            touchReactiveState(component);
            return !!column?.getIsVisible?.();
        },

        toggleVisibility(column, value) {
            column?.toggleVisibility?.(value);
        },
    };
}

export default function rzDataTable() {
    return {
        table: null,
        headerGroups: [],
        rows: [],
        footerGroups: [],
        hasRows: false,
        isEmpty: true,
        selectedRowCount: 0,
        _stateVersion: 0,
        _rowObserver: null,
        _flex: flex,
        sort: null,
        selection: null,
        pagination: null,
        filter: null,
        columns: null,
        announcement: {
            message: '',
            politeness: 'polite',
            reason: null,
        },
        _lastStatePayload: null,
        _boundSelectionChange: null,

        init() {
            const root = this.$el;
            const componentId = root?.dataset?.alpineRoot || this.$root?.id || root?.id || null;
            const transport = readJsonConfig(root);
            const data = transport.data || [];
            const columns = normalizeColumns(transport.columns);
            const rowModelGetters = buildRowModelGetters(transport.rowModelPipeline || {});
            const state = normalizeInitialState(transport.initialState);
            const rowIdPath = transport.rowStructure?.rowIdPath;

            validateRowIds(data, rowIdPath);

            let table = null;

            table = createTable({
                data,
                columns,
                state,
                enableSorting: transport.options?.enableSorting,
                enableFilters: transport.options?.enableFilters,
                enableColumnFilters: transport.options?.enableColumnFilters,
                enableGlobalFilter: transport.options?.enableGlobalFilter,
                enableHiding: transport.options?.enableHiding,
                enableRowSelection: transport.options?.enableRowSelection,
                enableMultiRowSelection: transport.options?.enableMultiRowSelection,
                enableSortingRemoval: transport.options?.enableSortingRemoval,
                enableMultiSort: transport.options?.enableMultiSort,
                getRowId: (originalRow, index) => {
                    const rawValue = getByPath(originalRow, rowIdPath);
                    return normalizeRowIdValue(rawValue, rowIdPath, index);
                },
                onStateChange: updater => {
                    const nextState = functionalUpdate(updater, table.options.state);

                    table.setOptions(prev => ({
                        ...prev,
                        state: nextState,
                    }));

                    this.refreshDerivedState();
                    this.dispatchStateEvents(componentId);
                },
                ...rowModelGetters,
            });

            this.table = table;
            this.sort = createSortApi(this);
            this.selection = createSelectionApi(this);
            this.pagination = createPaginationApi(this);
            this.filter = createFilterApi(this);
            this.columns = createColumnsApi(this);

            this.refreshDerivedState();
            this._lastStatePayload = normalizeStatePayload(this.table.getState(), componentId, this.table);
            writeStateInput(this.$el, this.table.getState());
            this.bindGeneratedSelectionCells(componentId);
            this.processHtmxInRows();

            this.dispatchEvent('rz:datatable:ready', {
                componentId,
            });
        },

        /**
         * Rows are rendered by Alpine (x-for) after htmx processed the page, so hx-* attributes in a row
         * template would do nothing. Process the elements Alpine adds (Summit SF-048). Ids that come from
         * the table's own templates (a component's generated id) would repeat in every row, so the copies
         * lose them (SF-054).
         */
        processHtmxInRows() {
            if (typeof MutationObserver !== 'function' || !this.$el || typeof this.$el.querySelectorAll !== 'function') {
                return;
            }

            // Ids inside x-for templates (copied once per row), including templates nested in them.
            const templateIds = new Set();
            const collect = (root, inLoop) => {
                for (const template of root.querySelectorAll('template')) {
                    const loop = inLoop || template.hasAttribute('x-for');
                    if (loop) {
                        for (const element of template.content.querySelectorAll('[id]')) {
                            templateIds.add(element.id);
                        }
                    }
                    collect(template.content, loop);
                }
            };
            collect(this.$el, false);
            const dropTemplateIds = (node) => {
                if (templateIds.size === 0) {
                    return;
                }
                if (node.id && templateIds.has(node.id)) {
                    node.removeAttribute('id');
                }
                for (const element of node.querySelectorAll('[id]')) {
                    if (templateIds.has(element.id)) {
                        element.removeAttribute('id');
                    }
                }
            };

            const process = (root) => {
                const htmx = window.htmx;
                if (!htmx || typeof htmx.process !== 'function') {
                    return;
                }
                htmx.process(root);
            };

            let pending = new Set();
            let scheduled = false;
            this._rowObserver = new MutationObserver((mutations) => {
                for (const mutation of mutations) {
                    for (const node of mutation.addedNodes) {
                        if (node.nodeType === 1) {
                            dropTemplateIds(node);
                            pending.add(node);
                        }
                    }
                }
                if (scheduled || pending.size === 0) {
                    return;
                }
                scheduled = true;
                // After Alpine has bound the clone's attributes (x-bind:hx-get) in the same tick.
                queueMicrotask(() => {
                    scheduled = false;
                    const nodes = pending;
                    pending = new Set();
                    for (const node of nodes) {
                        if (node.isConnected) {
                            process(node);
                        }
                    }
                });
            });
            this._rowObserver.observe(this.$el, { childList: true, subtree: true });
            // Rows Alpine rendered before the observer started.
            for (const template of this.$el.querySelectorAll('template')) {
                let sibling = template.nextElementSibling;
                while (sibling && sibling.tagName !== 'TEMPLATE') {
                    dropTemplateIds(sibling);
                    sibling = sibling.nextElementSibling;
                }
            }
            process(this.$el);
        },

        destroy() {
            this._rowObserver?.disconnect();
            this._rowObserver = null;
            if (this._boundSelectionChange) {
                this.$el?.removeEventListener?.('change', this._boundSelectionChange);
                this._boundSelectionChange = null;
            }
        },

        bindGeneratedSelectionCells(componentId) {
            if (!this.$el?.addEventListener || this._boundSelectionChange) {
                return;
            }

            this._boundSelectionChange = event => {
                const target = event.target;

                if (!target?.matches?.(selectionInputSelector)) {
                    return;
                }

                this.selection?.setRowSelectedById(target.dataset.rowId, target.checked);
                this.dispatchEvent('rz:datatable:row-selection-input-changed', {
                    componentId,
                    rowId: String(target.dataset.rowId),
                    selected: !!target.checked,
                });
            };

            this.$el.addEventListener('change', this._boundSelectionChange);
        },

        toggleColumnVisibility(id) {
            const column = this.columns?.getColumn(id);
            if (!column) {
                return;
            }

            this.columns.toggleVisibility(column);
        },

        refreshDerivedState() {
            this._stateVersion += 1;
            this.headerGroups = buildHeaderGroups(this.table);
            this.rows = buildRows(this.table);
            this.footerGroups = buildFooterGroups(this.table);
            this.hasRows = this.rows.length > 0;
            this.isEmpty = !this.hasRows;
            this.selectedRowCount = this.table?.getSelectedRowModel?.().rows.length || 0;
            if (this.filter) {
                this.filter.globalFilter = this.table?.getState?.().globalFilter ?? '';
            }
            if (this.columns) {
                this.columns.all = this.table?.getAllColumns?.() ?? [];
                this.columns.leaf = this.table?.getAllLeafColumns?.() ?? [];
                this.columns.visibleLeaf = this.table?.getVisibleLeafColumns?.() ?? [];
                this.columns.columnVisibility = this.table?.getState?.().columnVisibility ?? {};
            }

            this.refreshPaginationState();
        },

        refreshPaginationState() {
            if (!this.table || !this.pagination) {
                return;
            }

            const state = this.table.getState();
            const pageIndex = state.pagination?.pageIndex ?? 0;
            const pageSize = state.pagination?.pageSize ?? 10;
            const pageCount = this.table.getPageCount();
            const totalRows = this.table.getPrePaginationRowModel().rows.length;
            const visibleRows = this.rows.length;

            const startRow = totalRows === 0 ? 0 : (pageIndex * pageSize) + 1;
            const endRow = totalRows === 0 || visibleRows === 0
                ? 0
                : startRow + visibleRows - 1;

            this.pagination.pageIndex = pageIndex;
            this.pagination.pageSize = pageSize;
            this.pagination.pageCount = pageCount;
            this.pagination.canPreviousPage = this.table.getCanPreviousPage();
            this.pagination.canNextPage = this.table.getCanNextPage();
            this.pagination.totalRows = totalRows;
            this.pagination.startRow = startRow;
            this.pagination.endRow = endRow;
            this.pagination.items = buildPaginationItems(pageIndex, pageCount);
        },

        dispatchStateEvents(componentId) {
            if (!this.table) {
                return;
            }

            const state = this.table.getState();
            const payload = normalizeStatePayload(state, componentId, this.table);
            const previous = this._lastStatePayload;

            writeStateInput(this.$el, state);

            this.dispatchEvent('rz:datatable:state-changed', payload);

            if (stateSliceChanged(previous, payload, 'rowSelection')) {
                this.dispatchEvent('rz:datatable:selection-changed', {
                    componentId,
                    rowSelection: payload.rowSelection,
                    selectedRowCount: payload.selectedRowCount,
                    selectedRowIds: payload.selectedRowIds,
                });
                this.setAnnouncement('selection', normalizeSelectionSummary(payload));
            }

            if (stateSliceChanged(previous, payload, 'pagination')) {
                this.dispatchEvent('rz:datatable:page-changed', {
                    componentId,
                    pagination: payload.pagination,
                });
                this.setAnnouncement('pagination', normalizePaginationSummary(this, payload.pagination));
            }

            if (stateSliceChanged(previous, payload, 'sorting')) {
                this.dispatchEvent('rz:datatable:sort-changed', {
                    componentId,
                    sorting: payload.sorting,
                });
                this.setAnnouncement('sorting', normalizeSortSummary(payload.sorting));
            }

            if (stateSliceChanged(previous, payload, 'globalFilter') || stateSliceChanged(previous, payload, 'columnFilters')) {
                this.dispatchEvent('rz:datatable:filter-changed', {
                    componentId,
                    globalFilter: payload.globalFilter,
                    columnFilters: payload.columnFilters,
                });
                this.setAnnouncement('filter', normalizeFilterSummary(this, payload));
            }

            if (stateSliceChanged(previous, payload, 'columnVisibility')) {
                this.dispatchEvent('rz:datatable:column-visibility-changed', {
                    componentId,
                    columnVisibility: payload.columnVisibility,
                    visibleColumnIds: payload.visibleColumnIds,
                    visibleColumnCount: payload.visibleColumnCount,
                    columnCount: payload.columnCount,
                });
                this.setAnnouncement('columnVisibility', normalizeColumnVisibilitySummary(payload));
            }

            this._lastStatePayload = payload;
        },

        setAnnouncement(reason, message) {
            if (!message || this.announcement.message === message) {
                return;
            }

            this.announcement = {
                message,
                politeness: 'polite',
                reason,
            };

            this.dispatchEvent('rz:datatable:announcement', {
                componentId: this._lastStatePayload?.componentId ?? null,
                message,
                politeness: 'polite',
                reason,
            });
        },

        dispatchEvent(name, detail) {
            this.$el.dispatchEvent(new CustomEvent(name, {
                bubbles: true,
                detail,
            }));
        },
    };
}
