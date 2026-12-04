# Software Hub Room

**Good tools. Better work.**

A responsive, dark-themed software directory for practical engineering and productivity applications.

## Features

- Responsive desktop and mobile layout.
- Search and category filters.
- Product details and release history.
- Windows and Android download links.
- Release metadata and assets loaded automatically from GitHub Releases.
- Central product catalog in `data/software.json`.

## Repositories

- Website: [Ahm010109/software-hub-room](https://github.com/Ahm010109/software-hub-room)
- Releases: [Ahm010109/software-hub-Release](https://github.com/Ahm010109/software-hub-Release)

## Add a product

Add a product object to the `software` array in `data/software.json`. Set its name, category, description, supported platforms, and release keyword rules. The website will match published releases and downloadable assets from the Releases repository automatically.

Supported download asset types:
- Android: `.apk`
- Windows: `.zip`, `.exe`, `.msi`

For a product available on multiple platforms, add a separate release rule for each platform.

## Deployment

The GitHub Actions workflow in `.github/workflows/pages.yml` deploys the repository to GitHub Pages whenever changes are pushed to `main`, or when manually started with workflow dispatch.

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

## Notes

The website is static; no backend or database is required. Product catalog changes are made in `data/software.json`, while release versions and download URLs are retrieved at runtime from the public GitHub Releases API.
