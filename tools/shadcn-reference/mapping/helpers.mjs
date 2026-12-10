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
