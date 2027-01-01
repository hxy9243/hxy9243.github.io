---
title: How I Teach AI to Write Chinese Calligraphy
date: 2026-12-20
categories:
  - AI
tags:
  - AI
  - programming
  - calligraphy
---

## From An Old Hobby

I practiced Chinese calligraphy when I was very young and gave it up after a while. Still, it stuck with me every time I picked up a pen. It also taught me to appreciate the art. Earlier this year, when the whole internet was buzzing about what large language models could do, I decided to give them a calligraphy challenge and see just how &quot;intelligent&quot; they were.

The idea was simple. If I gave AI a piece of calligraphy, could it reproduce the shapes and write them in the right stroke order? The results quickly showed me where even the best models I tried struggled. The gap between what they could do and what I had in mind gave me something to work on.

My original goal was to generate authentic-looking calligraphy animations. The video models I tried often revealed a whole character from the top down. Sometimes they showed the wrong characters altogether. When they tried to imitate brushwork, the individual strokes often came out wrong. I still ran into these problems after I narrowed the task to a single character.

That gave me a place to start.

I haven’t achieved my holy grail yet. I did build a website where you can type in a poem and watch it being written in different fonts. I built the project through more than 100 conversations with coding assistants in Codex and Google Antigravity, without writing a single line of code by hand.

![An animated rendering of Spring Dawn in HanWang ShinSu, written in vertical columns from right to left.](/images/teaching-ai-chinese-calligraphy/hanwang-shinsu-calligraphy.gif)

<!-- more -->

![A frame from an early AI-generated calligraphy video showing a brush touching paper.](/images/teaching-ai-chinese-calligraphy/early-video-model.png)

## Getting the strokes in order

The first attempt was pretty bad. Watching it, I got the impression that somebody had put a mask over a finished piece of calligraphy and was gradually filling it in. It was painting a picture of somebody’s writing. Even the stroke order was wrong.

I tried all sorts of prompts, with little success. Most of the results either revealed the character as a single shape or got the stroke order wrong.

So I asked AI to go dig through the literature and see how other people had approached this problem.

I almost gave up before I found this decade-old gem. [Make Me a Hanzi](https://github.com/skishore/makemeahanzi), which I used through [Hanzi Writer Data](https://github.com/chanind/hanzi-writer-data), had already broken thousands of Chinese characters down into individual strokes. For each stroke, I had its outline, an approximate centerline, and its place in the writing order.

That was the first breakthrough. I could finally watch the strokes come out one by one in a fairly rigid regular script, or kaishu (楷书).

With that in place, the next thing I wanted to try was changing the font.

## Morphing the Shape

Now that I had a reference character, its stroke order, and a working animation, how could I adapt it to different styles or fonts?

I started with fonts because they already gave me the shapes I was aiming for. I just needed to adapt the writing to those shapes. My first idea was to take the reference strokes from Make Me a Hanzi, warp them to fit the target font, then replay them in the original order.

But problems quickly emerged.

Take a look at 目, the character for &quot;eye.&quot; There are two short horizontal strokes inside the box. Look at where they meet the left side.

When you write 目, the very first stroke is the vertical line on the left. By the time you lift your brush, how much of those two little horizontal lines should you be able to see?

None.

If you’re starting with a finished 目, though, all you see at each of those joints is one continuous patch of black ink. Here’s the kind of trouble I ran into when I tried to stretch the strokes from one font to fit another. Let the vertical stroke pick up a little ink from each of its neighbors, and the first thing the computer writes is a line with two little teeth sticking out of it.

Give too much of that ink to the horizontal strokes instead, and you bite chunks out of the vertical one. Either way, once all the strokes are in place, the evidence disappears.

![The first stroke of 目 picks up a large orange spur and a detached orange fragment. In the finished character, the same orange patches sit inside the two middle strokes.](/images/teaching-ai-chinese-calligraphy/mu-stroke-ownership.png)

*In this outline-only rerun with a Slender Gold script font, the first stroke picks up a big spur from the lower bar and a stray fleck from the upper one. The orange marks the same ink on both sides. By the time all five strokes are down, the misplaced ink blends into the inner bars.*

AI suggested a fairly straightforward way to measure how well the fitting worked. Lay the result over the character in the target font and measure how much of the ink overlaps. I also asked it to keep the edges of each stroke smooth.

Then it was just one new problem after another. Turn up the smoothing and the little teeth might go away, but a crisp corner somewhere else would turn into a round one. Turn it down and the jagged edges came back. Sometimes even extreme smoothing couldn’t get rid of a piece of the wrong stroke.

![Two renditions of 月 with a measured silhouette overlap of 87.0%.](/images/teaching-ai-chinese-calligraphy/yue-silhouette-comparison.png)

The fitting score looked almost perfect, but the writing sequence still looked gnarly. The resulting stroke looked nothing like something I’d write with a brush, which defeated the whole purpose.

I was pretty close to giving up again.

## What if I Shape From the Bones?

It occurred to me that I was spending an awful lot of effort trying to get the outside of a brushstroke right. What I really wanted to know was where the brush went.

When I was learning calligraphy as a kid, we often talked about giving a character &quot;bones.&quot; Before the brush even touches the paper, you picture the structure of the character and where its strokes will go.

Just when I was stuck, I thought of trying something different. What if I started with the bones? I could figure out where they went, then use them to guide the brush. That would give me more control over each stroke’s shape and where to smooth it.

I reused the morphing algorithm to align the reference strokes with the target font. From each warped stroke, I estimated a smooth centerline, or &quot;bone,&quot; and worked outward from it to estimate the stroke’s width. The resulting ribbons help decide which stroke should reveal each bit of the font’s ink. At a crossing, two strokes can share some of that ink.

To estimate the width of a horizontal stroke, the engine measures how far nearby pixels in that stroke’s warped layer lie from the bone, perpendicular to its direction. It sorts those distances and uses the 90th percentile as an estimate of the local **half-width**. A few stray pixels can lie much farther out without setting the width of the whole stroke. The engine then smooths the width estimates along the stroke. What started as an AI generation problem had become an image alignment and geometry problem.

There’s a fair amount of computer vision code behind [the version I ended up with](https://github.com/hxy9243/calligraphy/blob/ea6d497bc9534bb7f3e48f067d919c55731edbab/calligraphy/font_fitting.py). The part that helped me understand how it works was imagining what happens at the center of 十, the character for ten.

![The writing guide for 十 shows two separate strokes. The MasaFont target shows one merged silhouette. The fitted horizontal lies over the target, with dashes marking its old edge.](/images/teaching-ai-chinese-calligraphy/bone-alignment.png)

*The guide starts with two separate strokes. After aligning it to the target font, I can still inspect the horizontal by itself. The dashed outline shows where it was before the local warp.*

![Dots mark the center of short sections along the warped horizontal stroke. The lower panel shows the smoothed centerline and the ribbon drawn around it.](/images/teaching-ai-chinese-calligraphy/bone-ribbon.png)

*Each dot marks the center of one section of the fitted stroke. Smoothing those dots gives me the bone. Measuring sideways from it gives me the ribbon that guides where the ink goes.*

## Still Not Perfect

Of all the versions I tried, this was the first one that came close to what I’d pictured. I liked watching it write.

I still sometimes spot problems. One early example was 風, the character for &quot;wind.&quot;

In that animation, the brush stopped laying down ink a quarter of the way through the second stroke. For the next half of the time allotted to that stroke, nothing happened. Pieces of the missing middle turned up later, as the computer wrote other strokes.

The regression test checks a single spot in the glyph at pixel (249, 210). With only the second stroke drawn in full, that pixel had less than 10% opacity before the fix. The test requires more than 90% opacity after the fix.

![Before the fix, stroke two of 風 stalls between 25% and 75% and jumps to the foot, leaving a gap at the circled pixel. After the fix, it travels down the right edge and covers the pixel. The final glyphs match.](/images/teaching-ai-chinese-calligraphy/wind-regression.png)

*Look at the 75% column. Before the fix, the ink is still only at the top. After the fix, the stroke has almost reached the bottom. The circles mark the pixel checked by the test. Both versions finish with the same image.*

## Building on the website

One thing I find pretty neat about this approach is that the program can fit a character to a new font without calling an AI model. Once I’ve fitted a character to a particular font, I can save the result and reuse it. That also means I can host the site on a CPU-only machine without access to an AI model.

Building [the website](https://calligraphy.kevinhu.me/) was the easiest part of the project. You can type in a poem, watch the computer write it, and share the result as a video or a link. You can also write a short greeting to send to a friend.

I also turned the red seal into a QR code. It links to the video’s share page by default, and you can give it your own link.

I built most of the website with just a few prompts, then made lots of small adjustments. Please try it out and let me know what you think!

## Closing Thoughts

This was my first step toward teaching AI to write calligraphy. And I think this is going to be what software development is going to be like in the future: AI is great at following instructions, finding patterns, and turning ideas into demos. We observe and provide feedback, and AI handles the underlying details and implementation.

There’s still a lot of intuition in writing calligraphy that I find hard to capture in instructions. There’s still a long way to go before it can write as freely as a person. In more sophisticated calligraphy, the size and position of each character and the spaces between them all vary. Even within a single piece, the same character can be written in completely different ways. Those nuances are still beyond what my system can handle.

Spotting those gaps is how we can keep improving what AI helps us build. I think of that ability as &quot;taste.&quot; It comes from repeated practice and can be hard to put into words or prompts. And this is where we can guide AI by closing these gaps.

It took many tries to get a result I liked. Along the way, AI taught me quite a few things about calligraphy, computer-generated graphics, web design, and how to research and evaluate ideas. It also helped me understand and appreciate the art.

I have no doubt AI will broaden our horizons and help us notice problems we hadn’t thought to ask about.

![An animated spring-couplet design with calligraphy framing a red doorway.](/images/teaching-ai-chinese-calligraphy/spring-couplets.gif)

## Links

- Project source code: https://github.com/hxy9243/calligraphy
- Live website: https://calligraphy.kevinhu.me/
- Make-Me-A-Hanzi: https://github.com/skishore/makemeahanzi
