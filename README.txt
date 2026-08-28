LEVEL 10 IMPROVED — more cake, 22 candles, and her at the end.

TWO FILES
  src/components/game/Level10.tsx
  src/components/cake/PixelCake.tsx
  preview-22-candles.png · preview-ending.png

1. MUCH MORE TO CHOOSE FROM
   cake bases    3  -> 9   added Red Velvet, Matcha, Caramel, Funfetti,
                           Lemon, Blueberry
   frostings     5  -> 12  added Chocolate, Mint, Rose, Sky Blue, Gold,
                           Peach, Berry
   decorations   6  -> 12  added Stars, Sprinkles, Butterflies, Candy,
                           Leaves, Gems — each drawn as its own pixel sprite
   toppers       5  -> 10  added Gold Star, Butterfly, Number 22, Sparkler,
                           Rose Bouquet

2. CANDLES GO TO 22, AND SHE SETS THE NUMBER
   There is a − / number / + control and a "Make it 22 🎂" button, so she does
   not have to click 22 times. Clicking the cake still adds them one by one.

3. THE CANDLE LAYOUT — TWO THINGS HAD TO CHANGE
   · Every candle drew at the same height, so a second row would have landed
     exactly on top of the first. Candles now carry an optional y, and rows
     step upward so a back row reads as further away.
   · They were spreading wider than the cake. The top tier spans x 38-82 in the
     cake's own units, so they are now kept inside 42-78 and wrap to two rows
     past 8 and three past 15. All 22 sit on the tier — see the preview.

4. THE REAL CHARACTER AT THE END
   The drawn sprite that came with the cake game is replaced by the game's own
   character art, so she looks like herself. She is also larger (44vh, up from
   30vh) and the message panel moved to the top of the screen — dead centre, it
   was covering her face.

Verified by playing through: Red Velvet + Gold frosting + 22 candles + the
"22" topper, all the way to the ending. No page errors.

Type-check and production build clean.
