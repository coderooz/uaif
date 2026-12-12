/**
 * [File Info]
 * Name: index.ts
 * Purpose: Barrel export for CLI command registrations
 * Module: CLI — Commands
 */

export { registerDetectCommand } from './detect.js';
export { registerListCommand } from './list.js';
export { registerValidateCommand } from './validate.js';
export { registerAddCommand, findMatchingProvider } from './add.js';
export { registerRemoveCommand } from './remove.js';
export { registerInfoCommand } from './info.js';
export { registerDoctorCommand } from './doctor.js';
export { registerAdaptersCommand } from './adapters.js';
