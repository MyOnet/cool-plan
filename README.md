# Cool Plan

**A heat plan on paper for older people in Switzerland. You use the website, they only need the sheet.**

Built for HackTheCure 2026, track Environmental Development.

## The problem

- The summer of 2026 was the hottest in Switzerland since records began. About **1,260 deaths** were linked to heat (95% CI 1,053 to 1,479). Around **85% were people aged 75 or older**. [1]
- Good advice exists, but it is general, and much of it is online.
- A systematic review links heat-health action plans with lower mortality (RR 0.93, 95% CI 0.89 to 0.99). That evidence is about city and national plans, **not about a sheet like this one**. [2]

## What it does

A relative enters any address in Switzerland. Cool Plan prints two A4 pages in German, French, Italian or English:

1. **For the fridge:** a map with cooler places and drinking fountains within the walk the person can manage, simple rules, warning signs, and who to call.
2. **For the caller:** five questions for the daily call, boxes to tick for seven days, when to call 144, and what to do if nobody answers.

It also
- shows days over 30 degrees in the next week,
- warns when no chosen indoor place is listed as open on Sunday, and prints what was agreed for Sundays,
- replaces “drink 1.5 litres” with the doctor’s amount for people with a heart or kidney condition.

Other tools already map cool places. Cool Plan is for people who will not open a map app, and for the person who looks after them.

## Run it

Open `index.html`. No build step, no account, no tracking.
Tests: `node test.js`. Refresh the 25,940 places: `python3 scripts/fetch_places.py`.

## What we do not know

- **We do not measure temperatures.** Places are usually cooler, not guaranteed. Visit them before summer.
- In a sample of 1,128 drinking fountains across Switzerland, only 52% had an indoor place from our data within 15 minutes on foot. Elsewhere the sheet leaves a line for an agreed cool room.
- Walking times are estimates: straight line x 1.3 at 3 km/h. They ignore hills and stairs.
- Opening hours come from volunteers and can be wrong. Churches rarely list any.
- The call questions are our suggestion, based on federal advice. No clinician has reviewed them yet.
- French and Italian were translated with AI and need a native speaker.

## User tests

All on 1 January 2027, with four older people and one relative. We asked them to find the nearest cool place and a phone number on the sheet.

**First round: an 82-year-old woman** who lives alone in an elderly home with supervision. She saw both pages on a screen and on paper.

| What happened | What changed |
|---|---|
| The map looked too complicated to her, and she misread the places. She needed about 4 minutes, after the problems with the map. | Paler map, fewer and larger numbers, list before map |
| Asked what she would do when dizzy in the heat, she said she would turn on the AC "and hope for the best", or inform the staff. | Options for air conditioning and for homes with staff |
| She suggested listing things to do at the places. | One activity for each place |

With the new version, in German, she found the place in 25 seconds and the phone number in about 45 seconds. We also tried the daily call, which took about 5 minutes.

**Second round: three more people, aged 78, 80 and 82.** They saw the German sheet on paper and had a quick look at the website.

| What happened | What changed |
|---|---|
| All three found the place and the number by themselves, in about 1 minute on average. | |
| They did not know what to do on a Sunday. The Sunday warning was only on the website, not on the paper. | The sheet now has a line for Sunday |
| They already knew some of the places, but found it useful to think about them again. | |

We also showed it to one relative, who would be happy to use the website.

**What this does not show:** five people are few, and nobody has used the sheet on a hot day. The first woman already knew the sheet the second time. The Sunday line is new and has not been tested.

## How AI was used

Claude (Anthropic), an AI assistant, wrote most of the code, did the research and drafted this README, from the first version on 1 January 2027 to the redesign.

Tim Gallati chose the project, reviewed the code, ran the user tests and decided which changes to make. For example:

- **Simpler map:** in the first test the map was too complicated and the places were misread. It is now paler, has fewer and larger numbers, and comes after the list.
- **Something to do:** the woman who tested it wanted activities, not only places. Each cool place now has one.
- **Air conditioning and staff:** these were her first answers when asked what she would do in the heat. The plan can now include both.
- **Sundays:** three more people did not know what to do on a Sunday, when many places are closed. The sheet now says it.
- **Tested again:** he went back with the new version and timed it, and also tried the daily call.

## What Tim learned

- Heat is a problem people already know, including people close to me. I had not expected that.
- What matters most is whether an older person can find their way around the sheet. That is why I watched someone use it before changing it.

## Sources

1. Swiss TPH estimate for May to August 2026, reported by swissinfo and lenews.ch, November 2026
2. Systematic review of the effectiveness of heat-health protection interventions, PMC13697989
3. Advice on the sheet: bag.admin.ch/hitze and stadt-zuerich.ch/hitze
4. Places: © OpenStreetMap contributors, ODbL. Map and addresses: © swisstopo. Forecast: Open-Meteo.com. Fonts: Atkinson Hyperlegible and Gabarito, see `fonts/`
