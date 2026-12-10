// Shorthand for a component with one slot named Base (the [Slot] name is the component's own).
//   simple('Layout/RzCard', 'CardTitle', { literal: 'cn-card-title' })
export function simple(dir, type, base, options = {}) {
    return {
        property: options.property ?? type,
        type,
        description: options.description,
        file: `src/RizzyUI/Components/${dir}/${type}.Default.g.cs`,
        declaration: `public partial class ${type}`,
        slots: `${type}.Slots`,
        owner: `RzComponent<${type}.Slots>`,
        base,
        ...options,
    };
}

// Shorthand for a component whose styles live in a Styling/<Component>Styles.cs class with <Component>Slots.
//   styled('DataTable/RzTable', 'TableRow', { literal: 'cn-table-row' })
export function styled(dir, component, base, options = {}) {
    const type = `${component}Styles`;
    const slots = `${component}Slots`;
    return {
        property: options.property ?? component,
        type,
        description: options.description,
        file: `src/RizzyUI/Components/${dir}/Styling/${type}.Default.g.cs`,
        declaration: `public static partial class ${type}`,
        slots,
        owner: `RzComponent<${slots}>`,
        base,
        parity: { type: `RizzyUI.${component}` },
        ...options,
    };
}
