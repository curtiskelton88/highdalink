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
import type * as blog_admin from "../blog/admin.js";
import type * as blog_launchPosts from "../blog/launchPosts.js";
import type * as blog_posts from "../blog/posts.js";
import type * as blog_seed from "../blog/seed.js";
import type * as blog_validation from "../blog/validation.js";
import type * as checkouts from "../checkouts.js";
import type * as delivery from "../delivery.js";
import type * as emails_notify from "../emails/notify.js";
import type * as emails_send from "../emails/send.js";
import type * as emails_templates from "../emails/templates.js";
import type * as helpers from "../helpers.js";
import type * as orders from "../orders.js";
import type * as packages from "../packages.js";
import type * as payments from "../payments.js";
import type * as paypal from "../paypal.js";
import type * as placements from "../placements.js";
import type * as subscriptionPlans from "../subscriptionPlans.js";
import type * as subscriptions from "../subscriptions.js";
import type * as users from "../users.js";
import type * as writer from "../writer.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  "blog/admin": typeof blog_admin;
  "blog/launchPosts": typeof blog_launchPosts;
  "blog/posts": typeof blog_posts;
  "blog/seed": typeof blog_seed;
  "blog/validation": typeof blog_validation;
  checkouts: typeof checkouts;
  delivery: typeof delivery;
  "emails/notify": typeof emails_notify;
  "emails/send": typeof emails_send;
  "emails/templates": typeof emails_templates;
  helpers: typeof helpers;
  orders: typeof orders;
  packages: typeof packages;
  payments: typeof payments;
  paypal: typeof paypal;
  placements: typeof placements;
  subscriptionPlans: typeof subscriptionPlans;
  subscriptions: typeof subscriptions;
  users: typeof users;
  writer: typeof writer;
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
