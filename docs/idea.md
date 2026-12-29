# Family Medicine Reminder

**Hackathon:** HackForTomorrow  
**Round 1 idea brief**  
**Prepared for:** Monday Lin Paing Kee  
**Note:** Local prototype packaging only. This document is not a submission.

## Problem

In many homes, one person keeps track of medicines for a parent, a grandparent, and a child. Dose times live on paper slips, chat messages, and memory. A missed morning tablet is noticed late. A refill runs out on a Sunday. The caregiver cannot see, in one place, what is due, what is overdue, and who already took a dose.

## Who faces it

- Adult children caring for older parents at home
- Parents managing a child’s short course of medicine
- Older adults who share a household list with a relative
- Families with more than one daily medicine and more than one person to remind

## How the idea helps

Family Medicine Reminder puts the household on one board. Each dose shows the person, medicine, time, and instructions. The caregiver marks a dose taken or skipped. Overdue items stay visible until someone acts. A refill watch flags medicines that are running low. Adding a new medicine puts it on today’s list immediately. The board reduces missed doses and repeated “did you take it?” calls. It is a reminder tool, not a diagnosis tool.

## What will be built

A working local web prototype with:

- A household view with seeded family members and medicines
- Today’s dose list with due, overdue, taken, and skipped states
- Mark-taken and skip actions
- Refill alerts when remaining counts are low
- A simple form to add a medicine for a family member
- A README so a reviewer can install, start, and try the main workflow on localhost

The prototype runs with Node.js and seeded JSON data. It does not need a paid API key or a pharmacy integration. A later version could send phone reminders, but the first build proves the core job: one caregiver can see the family’s doses and close the loop on each one.
