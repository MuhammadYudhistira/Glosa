/**
 * The decor shop is hidden until it is redesigned (spec 3H §4.4): its
 * tables, server functions and coin awards stay, the balance keeps growing.
 * `Boolean(false)`, not `false`: a literal type would make every check on it
 * "always false" to the linter (no-unnecessary-condition).
 */
export const SHOP_ENABLED = Boolean(false)
