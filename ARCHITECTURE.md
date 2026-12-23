# Spectra Legacy (UAGB) — Architecture

## Introduction

Spectra Legacy (plugin slug: `ultimate-addons-for-gutenberg`) is the original Gutenberg block plugin by Brainstorm Force. It provides 51 blocks under the `uagb/` namespace using the classic Gutenberg block API (not the Interactivity API). The premium extension is `spectra-pro` (Spectra Legacy Pro).

**This is the v2 / legacy product line.** The successor product is `spectra-blocks` + `spectra-blocks-pro` (V3).

## System Architecture

```mermaid
graph TD
    A[ultimate-addons-for-gutenberg.php] --> B[class-uagb-loader.php]
    B --> C[class-uagb-init-blocks.php]
    B --> D[class-uagb-admin.php]
    B --> E[class-uagb-post-assets.php]
    B --> F[class-uagb-rest-api.php]
    C --> G[51 blocks — src/blocks/]
    C --> H[Block registration — includes/blocks/]
    D --> I[admin-core/ React SPA]
    E --> J[Per-post dynamic CSS/JS generation]
    F --> K[Custom REST endpoints]
    B --> L[lib/ Shared libraries]
    L --> M[zip-ai / one-onboarding / bsf-analytics / astra-notices / etc.]
```

## PHP Pattern

UAGB predates PSR-4 namespacing. All PHP is global-scope with `UAGB_` prefix:

```
classes/
  class-uagb-loader.php         Main singleton: bootstraps everything
  class-uagb-init-blocks.php    Registers all 51 blocks
  class-uagb-block-helper.php   Shared block utility methods (~122KB)
  class-uagb-post-assets.php    Per-post CSS/JS generation
  class-uagb-admin.php          Admin hooks
  class-uagb-rest-api.php       REST endpoint registration
  analytics/                    Block usage tracking
  migration/                    Data migration utilities
```

## Block Architecture

```
src/blocks/{block-name}/     ← Editor JS/SCSS
  block.json                   Block manifest
  index.js                     Block registration entry
  edit.js                      Editor React component
  attributes.js                Attribute definitions (shared pattern)
  styling.js                   Inline style generation

includes/blocks/{block-name}/ ← PHP rendering
  class-uagb-{block-name}-block.php   Render callback + asset registration
```

Blocks generate their styles as inline `<style>` tags per post (via `class-uagb-post-assets.php`), not as static CSS files.

## Block Extensions

`src/blocks/extensions/` — cross-cutting editor enhancements applied after block registration:
- Copy-paste block styles
- Custom CSS per-block
- Responsive controls (hide on device)
- Animations, sticky, z-index, display conditions

## Admin Dashboard

`admin-core/` — React SPA at `wp-admin/admin.php?page=spectra`.
- Has its own `package.json`, build pipeline, and `src/` directory
- Separate from the block JS build

## Shared Libraries (`lib/`)

| Library | Purpose |
|---------|---------|
| `zip-ai` | Zip AI assistant integration |
| `one-onboarding` | User onboarding flows |
| `bsf-analytics` | Analytics opt-in UI |
| `astra-notices` | Admin notices |
| `nps-survey` | NPS survey |
| `utm-analytics` | UTM parameter tracking |
| `zipwp-images` | ZipWP image picker |
| `batch-processing` | WP async background jobs |

## Build Pipeline

| Source | Tool | Output |
|--------|------|--------|
| `src/` JS/SCSS | Webpack (custom config) | `dist/` or block-specific output |
| `admin-core/src/` | Separate webpack | `admin-core/build/` |

## Data Flow — Block Styles

```mermaid
sequenceDiagram
    participant Post
    participant PostAssets
    participant Frontend

    Post->>PostAssets: wp_enqueue_scripts (per page load)
    PostAssets->>PostAssets: Parse block attributes from post content
    PostAssets->>PostAssets: Generate inline CSS for each block
    PostAssets->>Frontend: wp_add_inline_style() per block
    Frontend->>Frontend: Browser applies scoped inline styles
```

## Naming Reference

| Item | Convention |
|------|-----------|
| Block names | `uagb/{name}` |
| PHP classes | `UAGB_{Name}` |
| Constants | `UAGB_*` |
| Text domain | `ultimate-addons-for-gutenberg` |
| Script handles | `uagb-{name}` |
| Option keys | `uagb_{name}` |
| AJAX actions | `uagb_{name}` |
