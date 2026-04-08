/// <reference path="../.astro/types.d.ts" />

import type { SessionUser } from './lib/auth';

declare namespace App {
  interface Locals {
    user: SessionUser | null;
  }
}
