/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as artBanners from "../artBanners.js";
import type * as auth from "../auth.js";
import type * as cardModel from "../cardModel.js";
import type * as cards from "../cards.js";
import type * as comments from "../comments.js";
import type * as helpers from "../helpers.js";
import type * as modelCredits from "../modelCredits.js";
import type * as models from "../models.js";
import type * as photos from "../photos.js";
import type * as siteSettings from "../siteSettings.js";
import type * as stats from "../stats.js";
import type * as zenGarden from "../zenGarden.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  artBanners: typeof artBanners;
  auth: typeof auth;
  cardModel: typeof cardModel;
  cards: typeof cards;
  comments: typeof comments;
  helpers: typeof helpers;
  modelCredits: typeof modelCredits;
  models: typeof models;
  photos: typeof photos;
  siteSettings: typeof siteSettings;
  stats: typeof stats;
  zenGarden: typeof zenGarden;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
