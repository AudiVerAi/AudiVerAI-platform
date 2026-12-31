import { describe, expect, it } from 'vitest';
import { REQUIRED_PERMISSIONS_KEY } from '../auth/decorators/permissions.decorator.js';
import { FunctionsController } from './functions.controller.js';

describe('FunctionsController permission declarations', () => {
  it('declares an explicit permission for every endpoint', () => {
    const expected = new Map([
      ['create', ['functions.create']],
      ['findAll', ['functions.view']],
      ['findOne', ['functions.view']],
      ['update', ['functions.update']],
      ['updateStatus', ['functions.change_status']],
      ['findRepresentatives', ['functions.view']],
      ['findRepresentativeHistory', ['functions.view']],
      ['assignRepresentative', ['functions.assign_representatives']],
      ['changePrimary', ['functions.assign_representatives']],
      ['endRepresentative', ['functions.assign_representatives']],
      ['replaceRepresentative', ['functions.assign_representatives']],
      ['cancelRepresentative', ['functions.assign_representatives']],
    ]);

    for (const [method, permissions] of expected) {
      expect(Reflect.getMetadata(
        REQUIRED_PERMISSIONS_KEY,
        FunctionsController.prototype[method as keyof FunctionsController],
      )).toEqual(permissions);
    }
  });
});
