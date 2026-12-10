// The RizzyUI descriptors each shadcn/ui hook styles. generate-styles.mjs turns these into the default style layer
// (shadcn Vega, generated into each component's partial class) and one RzStyles.<Name> method per other style.
//
// An entry maps one RzTheme property:
//   property     RzTheme property name
//   type         the class with StructureDescriptor (and the generated CreateDefaultDescriptor)
//   file         where the default layer is generated (a partial of `type`)
//   declaration  the partial class declaration for `type`
//   slots/owner  the descriptor's slots and owner types
//   base         hook spec for the base slot
//   slotSpecs    hook specs for other slots ({ SlotName: spec })
//   variants     [{ accessor, type, values: { key: spec | { slots: { SlotName: spec } } } }]
//   compounds    [{ when, value: spec | { slots: { SlotName: spec } } }]
//   overrides    { SlotName: spec }
//
// A spec is a hook name ('cn-button'), an array of specs (joined), { classes: '...' } for literal classes, or
// { from: spec, replace: { word: word }, add: '...' } to derive classes from a hook: replace words such as color
// names, then add classes after them.

import button from './button.mjs';
import alert from './alert.mjs';
import badge from './badge.mjs';
import card from './card.mjs';
import display, { progress } from './display.mjs';
import inputs from './inputs.mjs';
import toggles, { radio } from './toggles.mjs';
import { tabs, accordion } from './navigation.mjs';
import overlays, { popups } from './overlays.mjs';
import misc, { codeBlockMappings, calendarMappings, toast } from './misc.mjs';
import { selectMappings, drawerMappings } from './selectDrawer.mjs';
import sidebar from './sidebar.mjs';
import derived from './derived.mjs';
import chat, { attachmentAndTrace, messageScroller } from './chat.mjs';
import menus, { command, contextMenu, menubar, navigationMenu } from './menus.mjs';
import table from './table.mjs';
import avatar from './avatar.mjs';
import field from './field.mjs';
import groups from './groups.mjs';
import layout from './layout.mjs';
import inputGroup, { otp, slider, questionnaireMappings, combobox } from './inputGroup.mjs';

export default [...alert, ...button, ...badge, ...card, ...display, ...inputs, ...toggles, ...radio, ...tabs, ...progress, ...accordion, ...overlays, ...popups, ...menus, ...table, ...avatar, ...field, ...groups, ...layout, ...inputGroup, ...otp, ...slider, ...contextMenu, ...menubar, ...command, ...navigationMenu, ...misc, ...sidebar, ...chat, ...attachmentAndTrace, ...messageScroller, ...codeBlockMappings, ...questionnaireMappings, ...calendarMappings, ...combobox, ...toast, ...selectMappings, ...drawerMappings, ...derived];
