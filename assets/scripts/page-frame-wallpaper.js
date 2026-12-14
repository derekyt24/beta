(() => {
    const body = document.body;
    const frame = document.getElementById('page-scroll');
    if (!body?.classList.contains('page-framed-wallpaper') || !frame) return;

    const mobileViewport = window.matchMedia('(max-width: 600px)');
    const originalBodyBackgroundImage = body.style.getPropertyValue('background-image');
    const originalBodyBackgroundPriority = body.style.getPropertyPriority('background-image');
    let bodyBackgroundIsAdjusted = false;

    function restoreAdjustedBackgrounds() {
        if (bodyBackgroundIsAdjusted) {
            if (originalBodyBackgroundImage) {
                body.style.setProperty('background-image', originalBodyBackgroundImage, originalBodyBackgroundPriority);
            } else {
                body.style.removeProperty('background-image');
            }
            bodyBackgroundIsAdjusted = false;
        }

    }

    function syncWallpaperFrame() {
        restoreAdjustedBackgrounds();

        const bodyStyle = window.getComputedStyle(body);
        const beforeStyle = window.getComputedStyle(body, '::before');
        const frameStyle = window.getComputedStyle(frame);
        const isMobile = mobileViewport.matches;
        const bodyWallpaper = bodyStyle.backgroundImage !== 'none'
            ? bodyStyle.backgroundImage
            : beforeStyle.backgroundImage;
        const frameWallpaper = frameStyle.getPropertyValue('--page-frame-source-image').trim();
        const configuredWallpaper = bodyStyle.getPropertyValue(
            isMobile ? '--page-frame-background-mobile' : '--page-frame-background'
        ).trim() || bodyStyle.getPropertyValue('--page-frame-background-image').trim();
        const wallpaper = isMobile
            ? (frameWallpaper && frameWallpaper !== 'none' ? frameWallpaper : bodyWallpaper !== 'none' ? bodyWallpaper : configuredWallpaper || 'none')
            : (bodyWallpaper !== 'none' ? bodyWallpaper : configuredWallpaper || 'none');
        const wallpaperStyle = bodyStyle.backgroundImage !== 'none'
                ? bodyStyle
                : beforeStyle.backgroundImage !== 'none'
                    ? beforeStyle
                    : bodyStyle;
        frame.style.setProperty('--page-frame-background-image', wallpaper || 'none');
        frame.style.setProperty('--page-frame-background-color', bodyStyle.backgroundColor);
        frame.style.setProperty('--page-frame-background-position', wallpaperStyle.backgroundPosition);
        frame.style.setProperty('--page-frame-background-size', wallpaperStyle.backgroundSize);
        frame.style.setProperty('--page-frame-background-repeat', wallpaperStyle.backgroundRepeat);

        if (!isMobile) return;

        body.style.setProperty('background-image', 'none');
        bodyBackgroundIsAdjusted = true;
    }

    syncWallpaperFrame();
    window.addEventListener('resize', syncWallpaperFrame);
    mobileViewport.addEventListener?.('change', syncWallpaperFrame);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', syncWallpaperFrame);
})();
