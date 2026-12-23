# How the sample's board was made

The board at `/preview` is about a made-up launch: a booking site, one person, and twelve agents that one Claude chat runs for them. It isn't written by
hand. A fresh Claude made it from the chat below, and it is kept word for word in `launch-board.json`: run E's, with one
line's step from run G. What the sample shows after Send is written beforehand. Runs A to E are from 22 December 2026, F and G from the day after.

**The set-up.** Each run was a new Claude (Opus 5.6) in Claude Code. It was given the connector's instructions and its tool exactly as the server sends
them (runs A to C before the change to titles, D and E after it, F and G after the change to surveys), and the chat. It couldn't call the tool, so it wrote down the arguments it would send.
It was told not to guess what a test would like to see, and not to make up lines the chat doesn't support. Claude Code also shows a new Claude the notes
kept on the account it runs on: each was told to use none of that, and a check by eye against the chat found nothing from it on the boards. No agent really ran.

| Run | What it was told of the day | What the board had |
| --- | --- | --- |
| A | 8:10 AM, Tuesday 22 December | 69 lines: 4 need the person, 14 in hand, 6 waiting, 4 queued, 6 that run on their own, 35 done. It said that the Friday in Nina's line is Christmas Day |
| B | The same | 70 lines: the same, with one more queued |
| C | 8:10 on a Tuesday, no date | 69 lines, as in A, with weekdays in place of dates. Of its 34 open lines, 19 had titles too long to show whole on one line |
| | *Then the tool's text for a title was changed, from "short and plain" to "short and plain: about 40 characters, so that it shows whole on one line. How far it has got, and any detail, go in next."* | |
| D | As C | 69 lines. No title too long |
| E | As C | 72 lines: the last three tickets are a line each. No title too long. **Run E made the sample's board** |
| | *Then the tool's text for a survey was changed: the survey does the explaining, so its line has a short title and a few words at most, and doesn't list the questions.* | |
| F | As C | 69 lines. The survey's line says "The launch date and the old bookings wait on these.", 10 words where run E had 32 |
| G | As C | 70 lines. It says "The launch date waits on these.", 6 words. **The sample has this one in place of run E's** |

In all seven, four lines need the person, and they are the same four, each in the form that fits it: the sign-in at the payment company as a step only they can
take, with its link; the eight questions as one line with a survey; how late people can cancel as a line with its three answers and one pick; and the two
customers' emails as a line to reply to. That is a good sign, not a promise: Claude makes a new board each time.

**The same story as Answers Are In's sample.** Its card holds the eight questions from Release, Code, Design and Pricing. What the two share is the same in both:
41 of 44 tickets closed, the rollback run in under two minutes on the test copy, both home pages finished, five similar tools compared, and nothing on
this board answers one of the eight.

**What Claude said under the board**

> The eight questions are ready: press "Answer the survey" on that line and I'll put them all on one card here. German's report says Jonas is back on Tuesday but not whether that means today, so tell me if you know.

The sample shows the first sentence.

## The chat

**The person:** We launch the new booking site soon. Can you send out agents to get it ready? One on the release, one on the code, one on design, one on pricing, and whoever else you need. Tell me when there's news.

**Claude:** They're out. Besides those four I've sent one each to testing, support, the help pages, the launch email, billing, research, the German version and the photos. Nina is taking the new pictures herself. I'll keep track of all of it here.

*(Claude has been running the twelve agents since yesterday. These are their latest reports to it, the newest last. It has read them all.)*

**Release:** The checklist is drafted and the rollback has been run through once on the test copy, in under two minutes. Two questions for the person before I can set the date. From now on I back up the new site every night at two, and check every hour that the old site still takes bookings. When the date is set I'll point the web address at the new site, at six that morning. Done so far: the test copy is up, the checklist, the rollback, and the list of everyone who has a key.

**Code:** 41 of 44 tickets are closed. I'm on the last three now: the pay button on older iPhones, reminder emails that go out in the wrong time zone, and the calendar's back arrow. Moving the old bookings starts once the person has answered; I have two questions. A watcher looks at the test copy for errors every ten minutes. Finished this week: sign-in with email, the booking form, the waiting list, gift vouchers, and repeat bookings.

**Design:** Both home pages are finished and tried out. Two questions for the person. I'm drawing the empty screens now, what people see before their first booking. Finished: the logo at small sizes, the colours, the booking page, and the confirmation page.

**Pricing:** I compared five similar tools and have two questions for the person. I'm checking every price on the site against the price list; four don't match so far, and I'm fixing those as I go. I'll compare the five tools again every Monday. Finished: the comparison, and the three plans' names.

**Testing:** I'm booking a room in nine browsers. Seven pass. I'm also going through the whole site with a screen reader; the calendar is the weak spot. After the browsers I'll see how many people at once it can take. Finished: the sign-up test, the refund test, and a test of all the forms.

**Support:** I'm sorting 1,300 old support emails by what they ask, with 90 left, and drafting answers to the twenty most common questions, eleven so far. New emails get sorted every hour. Two customers have written to the person by name about a double booking last month. They should read those themselves and say what to offer. Finished: the canned replies for a lost password, and the holiday message.

**Help pages:** Five of nine pages are written; I'm on the sixth. One thing only the person can decide: how late people can cancel without paying. 24 hours before is what most similar sites do, and I'd go with it; the others are 2 hours before, or any time. It's needed by Thursday, for the page after next. I look for broken links every Sunday. Finished: the page on refunds and the page on changing a booking.

**Launch email:** I'm writing two versions of the launch email. The three launch posts come after it. Finished: the mailing list is down from 5,200 to 4,860 after taking out the addresses that bounce, and the sender's address is set up.

**Billing:** Card payments can't be switched on until the bank says yes, by Wednesday. The person has to sign in once at the payment company, at https://pay.example.com/sign-in, so that I can finish the account; it's due tomorrow. I'm matching last month's payments to bookings now. Finished: tax for five countries, the invoice layout, and a test refund.

**Research:** I'm reading how three rival sites deal with people who don't turn up. After that, what they charge for late changes. Finished: what customers praised in last year's reviews, and which pages nobody visits.

**German:** The booking pages are in German; I'm on the help pages now. Jonas, who speaks it, will read everything once he is back on Tuesday. Finished: the menu, the emails, and the booking pages.

**Photos:** I'm cutting out and resizing 240 room pictures, 180 so far. After that I'll describe each one in words, for people who can't see them. Finished: finding the pictures that were missing, and one folder for all of them.

*(Nina, the photographer: she photographs the new front desk on Friday. Claude itself is listing every old web address and where it should go now: 612 so far.)*

*(Release, Code, Design and Pricing have eight questions between them. Claude has them ready to put on one card with the Answers Are In connector, which this chat also has.)*

**The person:** Show me the board: everything you and your agents are on, with what needs me first.
