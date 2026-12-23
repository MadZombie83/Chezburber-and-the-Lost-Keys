Chezburber and the Lost Keys - Chromebook package
=================================================

This zip contains the standalone offline game. It needs Chrome and a
physical keyboard. It makes no network requests.

Play in Chrome
--------------

1. Unzip this package into a folder in Files.
2. Open LostKeys.html in Chrome.
3. Press Enter or Space to start, and use Esc to pause.

Chrome can keep saves for a file you open from the same folder and path.
Use Players -> Export player to keep a backup before you move or rename
the file.

Play in the ChromeOS Linux container
-----------------------------------

Chromebooks can also run the Linux app in the Linux development environment
(Settings > About ChromeOS > Developers > Linux development environment).

Download one of the Linux packages from the same release:

- Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb
  Install it in the Linux terminal:
    sudo apt install ./Chezburber-and-the-Lost-Keys-12.5.0-linux-amd64.deb
  Then start "Chezburber and the Lost Keys" from the app menu.

- Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak
  Install it with Flatpak:
    flatpak install --user ./Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.flatpak
    flatpak run com.chezburber.lostkeys

- Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage
  Make it executable and run it:
    chmod +x ./Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage
    ./Chezburber-and-the-Lost-Keys-12.5.0-linux-x86_64.AppImage

The desktop app keeps saves in its own profile folder. A physical Chromebook
was not available for testing; the Linux packages are tested on Ubuntu and the
standalone game is tested in Chrome on Linux.

License: see LICENSE.txt. Lost Keys-original code and materials are
source-available proprietary software. Personal, household and classroom use
is free.
