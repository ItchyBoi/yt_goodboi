import random, json, itertools
openers = ["Great video!","Loved this one!","This was awesome!","Really enjoyed this.","Such a good watch!","What a video!","Fantastic content as always!","This made my day!","Brilliant stuff!","Awesome work!","So well done!","Really solid video.","Love it!","This was super fun to watch.","Top quality as always!","Wow, great job!","Nicely done!","This was really interesting.","Absolutely loved it!","Another great upload!","Such a fun video!","Great stuff here!","Really well made!","This deserves way more views!","Excellent video!"]
bodies = ["You can tell how much effort goes into these.","Really appreciate the work you put in.","Your videos never disappoint.","Thanks for putting this out there.","The quality keeps getting better.","Glad I found this channel.","Always a highlight of my day.","Your energy is great.","This channel is seriously underrated.","I watched it all the way through.","Your consistency is impressive.","This was time well spent.","Can't wait to see where this channel goes.","Every upload is worth watching.","Hope more people find this.","Really enjoyable from start to finish.","Your passion really shows.","Thanks for the great content.","You make it look easy.","Happy to support the channel.",""]
closers = ["Keep it up!","Looking forward to the next one!","Can't wait for more!","Keep up the great work!","Much love!","Cheers!","See you in the next one!","Respect!","All the best!","Rooting for you!","Have a great day!",""]
emojis = [""," 🔥"," 👏"," 🙌"," 💯"," ❤️"," 👍"," 😊"]
combos = []
for o,b,c,e in itertools.product(openers,bodies,closers,emojis):
    if not b and not c: continue
    if b.startswith("Thanks") and c.startswith("Thanks"): continue
    combos.append(" ".join(x for x in (o,b,c) if x)+e)
rng = random.Random(42)
picked = rng.sample(sorted(set(combos)), 3000)
assert len(set(picked)) == 3000
with open("comments.js","w") as f:
    f.write("// 3000 supportive comments. Edit freely; one string per line.\n")
    f.write("const YCH_COMMENTS = [\n")
    f.write(",\n".join("  "+json.dumps(p, ensure_ascii=False) for p in picked))
    f.write("\n];\n")
print(len(combos)); print("\n".join(picked[:8]))
