# nuxt.com

- **URL:** https://nuxt.com/docs/4.x/guide/best-practices/accessibility
- **Citation key:** [nuxt]
- **Quality:** primary
- **Angle/theme:** ARIA, accessible names & dynamic content
- **Retrieval:** Fetched 2026-11-27 with curl; main content, verbatim, converted from HTML to Markdown (sidebar navigation, "On this page" list and footer dropped).

---

# Nuxt accessibility

Best practices for accessibility in Nuxt apps.

Most of what makes an app accessible is not specific to Nuxt: color contrast, form semantics, and ARIA work the same here as in any Vue or plain HTML application, and the resources at the end of this guide cover them well.

What Nuxt does change is navigation. Once your app has hydrated, it routes on the client, so the document is never reloaded and the browser no longer announces a new page or resets focus for you. Nuxt ships with features that fill some of that gap, and a few conventions cover the rest. This guide outlines best practices for handling that.

`@nuxt/a11y` surfaces accessibility problems in your components while you develop, alongside the practices below. It is in alpha, so expect its API to change.

## Route Announcements

Screen readers announce a full page load by themselves, but they have no way of knowing that a client-side navigation happened. `<NuxtRouteAnnouncer>` solves this by rendering a hidden live region and writing the new page title into it after every navigation:

app.vue

```
<template>
  <NuxtRouteAnnouncer />
  <NuxtPage />
</template>
```

The announcer reads the title that Unhead rendered, so it is only as useful as your titles are. If two routes share the same `<title>`, users hear nothing on the way between them.

When you need to announce something else, or to change how urgently it is announced, use `useRouteAnnouncer`:

app/pages/search.vue

```
<script setup lang="ts">
const { set } = useRouteAnnouncer()
const { data: results } = await useFetch('/api/search')

watch(results, (results) => {
  set(`${results?.length ?? 0} results found`)
})
</script>
```

Read more in NuxtRouteAnnouncer.

For in-page updates that are not navigations, such as form validation or toasts, use `<NuxtAnnouncer>` with `useAnnouncer` instead.

## Page Titles

Because the route announcer follows the document title, giving every route a distinct title is the single most valuable thing you can do. Set a global template in `app.vue` and let each page fill in its own part:

app.vue

```
<script setup lang="ts">
useHead({
  titleTemplate: title => title ? `${title} - Nuxt` : 'Nuxt',
})
</script>
```

app/pages/about.vue

```
<script setup lang="ts">
useHead({
  title: 'About us',
})
</script>
```

If your titles come from route metadata rather than from the page itself, you can read `definePageMeta` values from `useRoute` in a layout.

Read more in SEO and Meta.

## Links

Use `<NuxtLink>` for in-app navigation. It renders a real `<a href="...">`, which means it is focusable, appears in the tab order, and works with middle-click and "open in new tab", all of which you would have to reimplement on a `<div>` with a `@click` handler calling `navigateTo`.

```
<template>
  <NuxtLink to="/about">About page</NuxtLink>
</template>
```

In a menu or a set of breadcrumbs, the link matching the current route already exposes `aria-current="page"`, so assistive technology can tell which item you are on. Where a different token describes the relationship better, such as a step in a multi-page form, set `ariaCurrentValue`:

```
<template>
  <NuxtLink
    to="/checkout/payment"
    aria-current-value="step"
  >Payment</NuxtLink>
</template>
```

Vue Router decides which link matches from the route and its params, not the query, so a link that differs from the current page only by its query is marked as the current page too: a set of filters or a list of `?edit=<id>` rows all announce "current page" at once. Only one element in a set should be current, so give such links an `aria-current` of their own. It takes precedence over the router's, and `undefined` removes the attribute:

```
<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <NuxtLink
    :to="{ query: { status: 'open' } }"
    :aria-current="route.query.status === 'open' ? 'true' : undefined"
  >Open</NuxtLink>
</template>
```

If the links switch between panels of the same page, the tabs pattern, with `role="tab"` and `aria-selected`, may be a better fit than `aria-current`.

Links to files in your `public/` directory, or to another app on the same origin, are not routes that Vue Router knows about. Mark them as `external` so the browser performs a real navigation instead of failing to match a route.

Read more in NuxtLink.

## Focus Management

After a client-side navigation, focus stays where it was, which is usually the link the user just activated. Vue Router does not move it and neither does Nuxt, so a keyboard user can end up tabbing through the whole header again to reach the content that just changed.

A skip link as the first tab stop of your app is the conventional fix, and it helps on the initial page load too:

app.vue

```
<template>
  <a
    class="skip-link"
    href="#main"
  >Skip to main content</a>
  <AppHeader />
  <main id="main">
    <NuxtPage />
  </main>
</template>

<style>
.skip-link {
  position: absolute;
  left: -9999px;
}
.skip-link:focus {
  position: static;
}
</style>
```

Following a link to `#main` moves the browser's sequential focus navigation starting point to `<main>`, even though `<main>` itself is not focusable, so in current browsers the next Tab moves to the first focusable element after that point: inside `<main>` when it contains one, otherwise past it.

If it suits your app, you can go further and move focus to the main region from a plugin whenever navigation changes the path. A script can only focus `<main>` once it has `tabindex="-1"`. Use `-1` rather than a positive value, which would move the element in the tab order and surprise everyone else:

app.vue

```
<template>
  <!-- ... -->
  <main
    id="main"
    tabindex="-1"
  >
    <NuxtPage />
  </main>
</template>
```

Navigations that only change the query or hash, such as a filter link or the skip link itself, leave focus where it is:

app/plugins/focus-main.client.ts

```
export default defineNuxtPlugin(() => {
  useRouter().afterEach((to, from) => {
    if (to.path === from.path) {
      return
    }
    nextTick(() => document.getElementById('main')?.focus())
  })
})
```

With `tabindex="-1"`, a click inside `<main>` on content that is not inside some other focusable element can focus `<main>` itself, because the browser focuses the nearest focusable ancestor of the clicked element. Take this into account if your app returns focus to the previously focused element, for example when closing a dialog.

Navigate around your app with the keyboard alone. Tabbing from the skip link into `<main>` after a couple of navigations will surface most focus problems quickly.

## Scroll Behavior

Nuxt scrolls to the top on a new route, restores the previous position when the user goes back, and scrolls to hash targets. If you need something different, such as smooth scrolling or a different offset, configure `scrollBehaviorType` or write your own `scrollBehavior` in `router.options.ts`. Bear in mind that smooth scrolling should respect the user's `prefers-reduced-motion` setting.

Read more in Custom routing.

## Useful Resources

- Web Accessibility Initiative (WAI)
- MDN: Accessibility
- Understanding WCAG 2.1
