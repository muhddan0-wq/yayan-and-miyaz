# Yayan and Miyaz
A little browser game. Two cartoon boys follow your mouse or finger, in a bedroom, on the street outside, and in a city they can smash. After the monster they grow: city, continent, Moon, Earth, planet, star and solar system size, with one or two players on the same iPad.

Play: https://muhddan0-wq.github.io/yayan-and-miyaz/

- iPad: open the link in Safari, then Share, Add to Home Screen.
- `index.html` is the room, the street and the boys. `city.js` is the city, the powers, the robots and the monster. `sizes.js` runs the bigger sizes, `mechs.js` draws the mechs, weapons and planets, `bosses.js` holds the bosses, `mobs.js` the smaller enemies, the mini bosses and the dig through the Earth. `deepmoon.js` holds the Continent and Moon sizes with their bosses, the Drowned King and Kagerax. The other files are the icon and its settings.
- `look.js` is the serious film look after King Blorg: lighting, glow, grain, black-and-white impact frames and the flash guard. `combos.js` holds the eight team attacks and the moment the cartoon breaks like glass. `worlds/` holds the planet pictures. `sounds/` holds the explosions and lasers: "Sci-fi Sounds" by Kenney (kenney.nl), free for any use (CC0).
- After changing a `.js` file, raise its `?v=` number in `index.html`, so iPads fetch the new one.
- Self-check: open `index.html#check`. It plays the whole game by itself, every size and boss, with one and two players. It takes a few minutes, then the tab title says "check passed". `#check-town` runs only the town, `#check-2-1,3` only sizes 1 and 3 with two players. Sizes: 0 town, 1 city, 2 continent, 3 Moon, 4 Earth, 5 planet, 6 star, 7 solar system.
