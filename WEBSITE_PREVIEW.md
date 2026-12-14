# Mine Study website preview

This branch publishes the existing browser frontend through GitHub Pages. The macOS Electron application and the `main` branch are kept unchanged.

The frontend is served from the repository root `index.html` and loads its application assets from `web/`.

This is a static, serverless deployment. The Study API and video CDN must permit browser requests (CORS) for all browser functionality to work. Browser downloads are controlled by the browser and are not equivalent to the Electron native download manager.
