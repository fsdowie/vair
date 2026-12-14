/* global __RELEASE_DATE__ */
import { useState, useRef, useEffect } from "react";
import { supabase } from './supabaseClient';
import InviteAccept from './InviteAccept';
import { DEFAULT_RULESET, RULESETS, rulesetById } from '../supabase/functions/_shared/rulesets.ts';
import { splitAnswer } from '../supabase/functions/_shared/answers.ts';

const EDGE_BASE = 'https://iunehbdazfzgfclkvvgd.supabase.co/functions/v1';
const SUPABASE_ANON_KEY = 'sb_publishable_SU4BJ5e9RLDl-3iSZHo-3g_mbHpD9cn';

// Guest mode: visitors can ask a couple of questions before registering.
// They get a Supabase anonymous sign-in on their first question; the limit
// itself is enforced server-side in ask-referee (see _shared/guest.ts).
const GUEST_USED_KEY = 'vair-guest-questions-used';
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;

// Cloudflare Turnstile token for signInAnonymously() (Supabase Auth → Bot
// Protection). Invisible unless Cloudflare wants an interaction. With no
// site key configured, resolves undefined and the sign-in skips the CAPTCHA.
function getCaptchaToken() {
  if (!TURNSTILE_SITE_KEY) return Promise.resolve(undefined);
  return new Promise((resolve, reject) => {
    const run = () => {
      const el = document.createElement('div');
      el.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:2000';
      document.body.appendChild(el);
      let widgetId;
      const finish = (fn, value) => {
        try { window.turnstile.remove(widgetId); } catch { /* already gone */ }
        el.remove();
        fn(value);
      };
      const fail = () => finish(reject, new Error('Verification failed. Please try again.'));
      widgetId = window.turnstile.render(el, {
        sitekey: TURNSTILE_SITE_KEY,
        appearance: 'interaction-only',
        callback: (token) => finish(resolve, token),
        'error-callback': fail,
        'timeout-callback': fail,
      });
    };
    if (window.turnstile) { run(); return; }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = run;
    script.onerror = () => reject(new Error('Could not load verification. Please try again.'));
    document.head.appendChild(script);
  });
}

const LAWS_TEXT = "1\nLaws \nof the Game\n25/26\n\n4\nEffective from 1st July 2025\nThis booklet may not be reproduced or translated in whole or in part in any manner \nwithout the permission of The International Football Association Board.\nSelected images kindly provided by FIFA and the respective confederations, and used with their \npermission.\nThe International Football Association Board\nM\u00fcnstergasse 9, 8001 Zurich, Switzerland\nT: +41 (0)44 245 1886, F: +41 (0)44 245 1887\nwww.theifab.com \n\n5\nLaws \nof the Game\n2025/26\n\n6\nContents\nAbout the Laws\nNotes and modifications\nNotes on the Laws of the Game\nGeneral modifications\n\u2018Only the captain\u2019 guidelines\nGuidelines for temporary dismissals (sin bins)\nGuidelines for return substitutes\nAdditional permanent concussion substitutions protocol\nLaws of the Game 2025/26\n1 The Field of Play\n2 The Ball\n3 The Players\n4 The Players\u2019 Equipment\n5 The Referee\n6 The Other Match Officials\n7 The Duration of the Match\n8 The Start and Restart of Play\n9 The Ball in and out of Play\n10 Determining the Outcome of a Match\n11 Offside\n12 Fouls and Misconduct\n13 Free Kicks\n14 The Penalty Kick\n15 The Throw-in\n16 The Goal Kick\n17 The Corner Kick\n9\n16\n17\n20\n24\n28\n32\n34\n39\n41\n51\n55\n63\n69\n79\n87\n91\n95\n97\n103\n109\n125\n129\n135\n139\n143\n\nLaws of the Game 2025/26 | Contents 7\nVideo assistant referee (VAR) protocol\nFIFA Quality Programme\nLaw changes 2025/26 \nOutline summary of Law changes\nDetails of all Law changes\nGlossary\nFootball bodies\nFootball terms\nReferee terms\nPractical guidelines for match officials\nIntroduction\nPositioning, movement and teamwork\nBody language, communication and whistle\nOther advice\n146\n156\n160 \n161\n164\n172\n173\n174\n184\n186\n187\n188\n202\n208\n\n8\n\n9\nAbout \nthe Laws\n\n10\n\n11\nFootball is the greatest sport on earth. It is played on every continent, in every \ncountry and at many different levels. The fact that the Laws of the Game are the \nsame for all football throughout the world, from the FIFA World Cup\u2122 through \nto a game between young children in a remote village, is a considerable \nstrength which must continue to be harnessed for the good of football \neverywhere.\nFootball must have Laws which keep the game fair \u2013 this is a crucial foundation \nof the \u2018beautiful game\u2019 and a vital feature of the \u2018spirit\u2019 of the game. The best \nmatches are those where the referee is rarely needed because the players play \nwith respect for each other, the match officials and the Laws.\nFootball\u2019s Laws are relatively simple compared to most other team sports, but \nas many situations are subjective and match officials are human, some \ndecisions will inevitably be wrong or cause debate and discussion. For some \npeople, this discussion is part of the game\u2019s enjoyment and attraction but, \nwhether decisions are right or wrong, the \u2018spirit\u2019 of the game requires that \nreferees\u2019 decisions must always be respected. All those in authority, especially \ncoaches and team captains, have a clear responsibility to the game to respect \nthe match officials and their decisions.\nThe Laws cannot deal with every possible situation, so where there is no direct \nprovision in the Laws, The IFAB expects the referee to make a decision within \nthe \u2018spirit\u2019 of the game and the Laws \u2013 this often involves asking the question, \n\u2018what would football want/expect?\u2019\nPoor participant behaviour is an area of increasingly great concern, and it is \nessential that everyone involved in the game be treated with respect to keep it \nenjoyable and fair. Following their successful implementation in several \ncountries, the \u2018Only the captain\u2019 guidelines are now included as a \nLaws of the Game 2025/26 | About the Laws\nThe philosophy and spirit \nof the Laws\n\n12\nrecommendation in the Laws, as there is widespread confidence that having \nonly the captain approach the referee after major incidents/decisions will \ngreatly improve interactions between the players and the referee, as well as the \noverall atmosphere on the field of play and the image of the game. This is vital \nfor the game\u2019s future, including the recruitment and retention of referees.\nDuring 2024/25, trials were conducted to deal more effectively with \ngoalkeepers holding the ball for too long. As a result, Law 12 has been changed \nso that goalkeepers will now be penalised if they hold the ball for more than \neight seconds, with a corner kick being awarded to the opposition in such \ncases. The trials clearly demonstrated that a corner kick is an effective \ndeterrent that is easier to manage and can be set up much more quickly than \nan indirect free kick in the penalty area. The eight seconds will be strictly \nenforced by the referee, who will visually count down the last five seconds with \nthe fingers of a raised hand.\nAs a result of another successful trial, competitions now have the option of the \nreferee announcing and explaining the final decision after a video assistant \nreferee (VAR) \u2018review\u2019 or lengthy VAR \u2018check\u2019.\nThe Laws must also contribute to the safety and welfare of players and it is \nThe IFAB\u2019s responsibility to react quickly and appropriately to support the \ngame\u2019s participants, through the Laws themselves, when the need arises. \nTo that end, competitions have the option of allowing the use of \u2018additional \npermanent concussion substitutions\u2019. This enables teams to prioritise the \nwelfare of a player who has an actual or suspected concussion without \nsuffering a numerical disadvantage.\nAccidents inevitably occur, but the Laws aim to help make the game as safe as \npossible, balancing player welfare and sporting fairness. This requires referees \nto use the Laws to deal strongly with those players whose actions are too \naggressive or dangerous. The Laws embody the unacceptability of unsafe play \nin their disciplinary phrases, such as \u2018reckless challenge\u2019 and \u2018endangering the \nsafety of an opponent\u2019 or \u2018using excessive force\u2019.\n\n13\nTo promote a greater understanding of the Laws, The IFAB has published \n\u2018Football Rules \u2013 simplified Laws of the Game\u2019, which have been written to make \nthe Laws easier to understand, especially for young people, potential or newly \nqualified referees, adults who referee occasionally, players, coaches, spectators \nand the media.\nVisit www.footballrules.com to access or download Football Rules, which can \nbe sorted alphabetically or by category.\nAn audio version of the Laws of the Game can be accessed at: \nwww.theifab.com.\nLaws of the Game 2025/26 | About the Laws\n\n14\nManaging changes \nto the Laws \nFootball must remain attractive and enjoyable for players, match officials and \ncoaches, as well as spectators, fans and administrators, regardless of age, \ngender, race, religion, culture, ethnicity, sexual orientation or disability. \nIt is also crucial to uphold the universality of the Laws to allow young players \nto watch matches on television and then attempt to replicate what they have \nseen on the field. Therefore, any changes to the Laws must benefit the game as \na whole, which often requires testing or trialling the proposed modifications \nfirst. \nFor every proposed change, the focus is on fairness, integrity, respect, safety, \nthe enjoyment of participants and spectators and, where appropriate, using \ntechnology to enhance the game. \nThe IFAB will continue to work with its advisory panels and engage in \nextensive consultations with stakeholders so that changes to the Laws benefit \nfootball at all levels and in every corner of the world. This should help ensure \nthat the integrity of the game, the Laws themselves and the match officials are \nrespected, valued and protected.\nThe IFAB greatly values its engagement with people worldwide and is always \nhappy to receive suggestions or questions relating to the Laws of the Game. \nPlease continue to send your ideas, suggestions and questions to: \nlawenquiries@theifab.com.\nFor more information on the history of the Laws of the Game and current \ndevelopments, including trials, please visit our website: www.theifab.com.\n\n15\n\nNotes and \nmodifications\n\nLaws of the Game 2025/26 | Notes and modifications 17\nOfficial languages\nThe IFAB publishes the Laws of the Game in English, French, German \nand Spanish. If there is any divergence in the wording, the English text is \nauthoritative.\nOther languages\nNational football associations (FAs) which translate the Laws of the Game can \nobtain the layout template for the 2025/26 edition of the Laws from The IFAB \nby contacting: info@theifab.com.\nNational FAs which produce a translated version of the Laws of the Game \nusing this format are invited to send a copy to The IFAB (stating clearly on \nthe front cover that it is that national FA\u2019s official translation) so it can be \nposted on The IFAB\u2019s website for use by others.\nMeasurements\nIf there is any divergence between metric and imperial units, the metric units \nare authoritative. \nApplying the Laws \nThe same Laws apply in every match in every confederation, country, \ntown and village and, apart from the modifications permitted by The IFAB \n(see \u2018General modifications\u2019), the Laws must not be modified or changed, \nexcept with the permission of The IFAB.\nThose who are educating match officials and other participants should \nemphasise that:\n\u2022\u2002referees should apply the Laws within the \u2018spirit\u2019 of the game to help \nproduce fair and safe matches\nNotes on the Laws \nof the Game\n\n18\n\u2022\u2002everyone must respect the match officials and their decisions, remembering \nand respecting that referees are human and will make mistakes\nPlayers have a major responsibility for the image of the game and the team \ncaptain should play an important role in helping to ensure that the Laws and \nreferees\u2019 decisions are respected.\nKey\nThe main Law changes are underlined in yellow and highlighted in the margin.\nEditorial changes are underlined. \nYC = yellow card (caution); RC = red card (sending-off).\n\n19\n\n20\nThe universality of the Laws of the Game means that the game is essentially \nthe same in every part of the world and at every level. As well as creating a \n\u2018fair\u2019 and safe environment in which the game is played, the Laws should also \npromote participation and enjoyment. \nHistorically, The IFAB has allowed national football associations (FAs) some \nflexibility to modify the \u2018organisational\u2019 Laws for specific categories of football. \nThe IFAB strongly believes that national FAs should be able to modify some \naspects of the way football is organised if it will benefit football in their own \ncountry. \nHow the game is played and refereed should be the same on every football field \nin the world, from the FIFA World Cup\u2122 final to the smallest village. However, \nthe needs of a country\u2019s domestic football should determine how long the game \nlasts, how many people can take part and how some unfair behaviour is \npunished. \nAll national FAs (and confederations and FIFA) have the option to modify all or \nsome of the following organisational areas of the Laws of the Game for football \nfor which they are responsible:\nFor all levels of the game:\n\u2022\u2002the number of substitutions each team is permitted to use up to a maximum \nof five*, except in youth football, where the maximum will be determined by \nthe national association, confederation or FIFA\n\u2022\u2002the use of additional permanent concussion substitutions (applying \nThe IFAB\u2019s protocol)\n\u2022\u2002the implementation of the \u2018Only the captain\u2019 guidelines\n*See also Law 3 for the conditions that apply to matches that go to extra time \nand details on the restriction on substitution opportunities.\nGeneral modifications\n\n21\nFor youth, veterans, disability and grassroots football:\n\u2022\u2002size of the field of play\n\u2022\u2002size, weight and material of the ball\n\u2022\u2002width between the goalposts and height of the crossbar from the ground\n\u2022\u2002duration of the two (equal) halves of the game (and two equal halves of \nextra time) \n\u2022\u2002number of players\n\u2022\u2002use of return substitutes\n\u2022\u2002use of temporary dismissals (sin bins) for some/all cautions (YCs)\n\u2022\u2002specific requirements for the captain\u2019s compulsory armband\nIn addition, to allow national FAs further flexibility to benefit and develop their \ndomestic football, the following changes relating to \u2018categories\u2019 of football are \npermitted:\n\u2022\u2002national FAs, confederations and FIFA have the flexibility to decide the age \nrestrictions for youth and veterans football\n\u2022\u2002each national FA will determine which competitions at the lowest levels of \nfootball are designated as \u2018grassroots\u2019 football\nThe IFAB\u2019s trials \nThere are times when a potential Law change needs to be tested or trialled to \nevaluate both the expected and unexpected impacts that it may have on the \ngame. Confederations, national FAs and competition organisers must have \npermission from The IFAB to take part in any such trials.\nIn 2025/26, The IFAB will continue to oversee trials at lower levels of the game \ninvolving official cooling-off periods following some confrontation situations.\nFurther details on, and the protocols for, all trials may be found at \nwww.theifab.com (in the \u2018Trials\u2019 section).\nThose wishing to apply to take part in any trial should contact The IFAB using: \ntrials@theifab.com.\nLaws of the Game 2025/26 | Notes and modifications\n\n22\nPermission for other modifications\nNational FAs have the option to approve any of the above modifications for \ndifferent competitions \u2013 there is no requirement to apply them universally or \nto apply them all. However, no other modifications are allowed without the \npermission of The IFAB. \nNational FAs are asked to inform The IFAB of their use of these modifications, \nand at which levels, as this information, and especially the reason(s) why the \nmodifications are being used, may identify development ideas or strategies \nwhich The IFAB can share to assist the development of football in other \nnational FAs.\nThe IFAB would also be very interested to hear about other potential \nmodifications to the Laws of the Game which could increase participation, \nmake football more attractive and promote its worldwide development.\n\n23\n\n24\nIntroduction\nRespect and fairness are core values of football, but referees and other match \nofficials are regularly subjected to verbal and/or physical dissent when they \nmake decisions. In extreme cases, players sometimes run at referees and \nsurround or mob them, which shows a lack of respect for the referee, harms \nthe image of the game and can be intimidating and upsetting.\nStronger collaboration between the referee and the team captains can help \ninstil fairness and mutual respect. In this regard, so that the referee can explain \nkey decisions, only the captains will be allowed to approach the referee, \nprovided that they do so respectfully and conduct themselves as such. At the \nsame time, it will be the responsibility of each captain to ensure that their \nteam-mates remain a reasonable distance from the referee and do not interfere \nin the interaction between the referee and the team captain(s).\nThe following simple guidelines should assist organisers of competitions \nwishing to apply the \u2018only the captain\u2019 principles.\nGuidelines\n\u2022\u2002Normal interactions between players and the referee are allowed and remain \nimportant (to promote transparency and avoid possible frustration and \nconflict)\n\u2022\u2002Any player (including the captain) who shows dissent by word or action will \nbe cautioned (yellow card)\n\u2022\u2002The referee will, where appropriate, explain important decisions to the \ncaptain(s) and/or the player(s) involved in an incident\n\u2018Only the captain\u2019 \nguidelines\n\nLaws of the Game 2025/26 | Notes and modifications 25\n\u2022\u2002To prevent players mobbing or surrounding the referee in major situations \nand following key incidents or decisions:\n\u2022 only one player from each team \u2013 usually the captain \u2013 is allowed to \napproach the referee and, when doing so, they must always interact in a \nrespectful manner\n\u2022 the referee may instruct/encourage players (verbally or with gestures) not \nto approach them\n\u2022 the team captains are responsible for helping to direct their team-mates \naway from the referee\n\u2022 players who approach/surround the referee when they are not permitted \nto do so may be cautioned (yellow card)\n\u2022 if appropriate, the referee may delay the restart of play to allow the \ncaptain(s) time to speak with their team-mates to explain a decision, \ndemand proper behaviour, etc.\n\u2022\u2002Interaction with, or an approach by, any player other than the captain is at \nthe discretion of the referee, e.g. if the player has committed an offence, been \nfouled and/or is injured\nWhen the captain is the goalkeeper\n\u2022\u2002Where the goalkeeper is the captain, the referee must be told, no later than \nat the coin toss before kick-off, which player is nominated to approach the \nreferee instead of the goalkeeper\n\u2022\u2002Only the goalkeeper or the nominated player, not both, may approach the \nreferee\n\u2022\u2002If the nominated player is substituted or sent off, another player must be \nnominated\n\n26\nOption for youth, veterans, disability and grassroots football\nThe guidelines below apply only to youth, veterans, disability and grassroots \nfootball. \n\u2022\u2002The referee can initiate the \u2018only the captain\u2019 guidelines by blowing the \nwhistle and using the following signal:\n\u2022 Raising both arms above their head and crossing them at the wrists\n\u2022 Uncrossing their arms and moving them in front of their body with their \npalms open in a forward pushing motion to indicate that the players must \nnot approach\n\u2022 A captain-only zone will then extend for 4 m (4.5 yds) around the referee\n\u2022 Where appropriate, the referee may move away from the players to create \nthe captain-only zone\n\u2022 No player is permitted to enter the captain-only zone except each team\u2019s \ncaptain, who should wear an identifying armband\n\u2022 The captain has a degree of responsibility for encouraging team-mates to \nrespect the captain-only zone and remain at least 4 m (4.5 yds) away from \nthe referee\n\n27\n\u2022\u2002If one player other than the captain enters the captain-only zone, the \noffender should be cautioned (YC) for dissent by action\n\u2022\u2002If more than one player from a team enters the captain-only zone, at least \none player must be cautioned (YC) \u2013 this will usually be the first \nunauthorised player to enter the captain-only zone or the player whose \napproach is most aggressive\n\u2022\u2002Any incident in which more than one unauthorised player from a team enters \nthe captain-only zone must be reported to the appropriate authorities after \nthe match*\n*It is strongly recommended that competition organisers have sanctions in place \nto deal with situations where more than one player from a team enters the \ncaptain-only zone.\nLaws of the Game 2025/26 | Notes and modifications\n\n28\nIntroduction\nTemporary dismissals (sin bins) for all or some cautionable (YC) offences are \nan option in youth, veterans, disability and grassroots football competitions, \nsubject to the approval of the competition\u2019s national FA, confederation or FIFA \n(whichever is appropriate).\nThe 138th Annual General Meeting of The IFAB approved a revised version of \nthe \u2018Guidelines for temporary dismissals (sin bins)\u2019.\nReference to temporary dismissals is found in:\nLaw 5. The Referee\n5.3 Powers and duties \u2013 Disciplinary action\nThe referee has the power to show yellow or red cards and, where competition \nrules permit, temporarily dismiss a player, from entering the field of play at the \nstart of the match until after the match has ended, including during the \nhalf-time interval, extra time and penalties (penalty shoot-out).\nA temporary dismissal is when a player commits a cautionable (YC) offence and \nis punished by an immediate \u2018suspension\u2019 from participating in the next part of \nthe match. The philosophy is that an \u2018instant punishment\u2019 can have a significant \nand immediate positive influence on the behaviour of the offending player and, \npotentially, the player\u2019s team.\nThe national FA, confederation or FIFA should approve (for publication in the \ncompetition rules) a temporary dismissal protocol within the following \nguidelines:\nGuidelines for temporary \ndismissals (sin bins)\n\n29\nPlayers only\n\u2022\u2002Temporary dismissals apply to all players (including goalkeepers) but not to \ncautionable (YC) offences committed by a substitute or substituted player\nReferee\u2019s signal\n\u2022\u2002The referee will indicate a temporary dismissal by showing a yellow card and \nthen clearly pointing with both arms to the temporary dismissal area \n(usually the player\u2019s technical area)\nTemporary dismissal period\n\u2022\u2002The length of the temporary dismissal is the same for all offences \n\u2022\u2002The length of the temporary dismissal should be 10-15% of the total playing \ntime (e.g. 10 minutes in a 90-minute match; 8 minutes in an 80-minute \nmatch)\n\u2022\u2002The temporary dismissal period begins when play restarts after the player \nhas left the field of play \n\u2022\u2002The referee should include in the temporary dismissal period any time \u2018lost\u2019 \nfor a stoppage for which \u2018additional time\u2019 will be allowed at the end of the \nhalf (e.g. substitution, injury, goal celebration, etc.)\n\u2022\u2002Competitions must decide who will help the referee time the dismissal \nperiod \u2013 it could be the responsibility of a delegate, fourth official or neutral \nassistant referee; conversely it could be a team official \n\u2022\u2002Once the temporary dismissal period has been completed, the player can \nreturn from the touchline with the referee\u2019s permission, when the ball is next \nout of play\n\u2022\u2002The referee has the final decision as to when the player can return\n\u2022\u2002A temporarily dismissed player can only be substituted after the temporary \ndismissal period has ended (and only if the team has not used all its \npermitted substitutes and/or substitution opportunities, if applicable)\n\u2022\u2002If a temporary dismissal period has not been completed at the end of the \nfirst half, the remaining period is served from the start of the second half; \nthis also applies in extra time\n\u2022\u2002If a temporary dismissal period has not been completed at the end of the \nsecond half when extra time is to be played, the remaining period is served \nfrom the start of extra time\nLaws of the Game 2025/26 | Notes and modifications\n\n30\n\u2022\u2002A player who is still serving a temporary dismissal at the end of the match is \npermitted to take part in penalties (penalty shoot-out) as temporary \ndismissals are not used during penalties (penalty shoot-out)\nTemporary dismissal area\n\u2022\u2002A temporarily dismissed player should remain within the technical area \n(where one exists) or with the team\u2019s coach/technical staff, unless \u2018warming \nup\u2019 (under the same conditions as a substitute)\nOffences during a temporary dismissal period\n\u2022\u2002A temporarily dismissed player who commits a cautionable (YC) or \nsending-off (RC) offence during their temporary dismissal period will take \nno further part in the match and may not be replaced or substituted \nFurther disciplinary action\n\u2022\u2002Competitions/national FAs will decide if temporary dismissals must be \nreported to the appropriate authorities and whether any further disciplinary \naction may be taken e.g. suspension for accumulating a number of temporary \ndismissals, as with \u2018standard\u2019 cautions (YCs)\nTemporary dismissal systems\nA competition may use either of the following temporary dismissal systems: \n\u2022\u2002System A \u2013 for all cautionable (YC) offences \n\u2022\u2002System B \u2013 for some cautionable (YC) offences\nSystem A \u2013 temporary dismissal for all cautionable (YC) offences\n\u2022\u2002All cautionable (YC) offences are punished with a temporary dismissal\n\u2022\u2002A player who receives a second caution (YC) in the same match:\n\u2022 will serve a second temporary dismissal period and then take no further \npart in the match\n\u2022 may be replaced by a substitute at the end of the second temporary \ndismissal period if the player\u2019s team has not used its maximum number of \nsubstitutes and/or substitution opportunities, if applicable (this is \nbecause the team has already been \u2018punished\u2019 by playing without that \nplayer for two temporary dismissal periods)\n\n31\nSystem B \u2013 temporary dismissal for some cautionable (YC) offences*\n\u2022\u2002A predefined list of cautionable (YC) offences will be punished by a \ntemporary dismissal \n\u2022\u2002All other cautionable (YC) offences are punished with a yellow card but no \ntemporary dismissal\n\u2022\u2002A player who receives two cautions (YCs) in the same match is sent off (RC), \neven if one caution is/both cautions are for a temporary dismissal offence\n*Some competitions may find it valuable to use temporary dismissals only for \noffences relating to \u2018inappropriate\u2019 behaviour, e.g. \n\u2022\u2002Simulation\n\u2022\u2002Deliberately delaying the opposing team\u2019s restart of the match \n\u2022\u2002Dissent or verbal comments or gestures\n\u2022\u2002Stopping or interfering with a promising attack by holding, pulling, pushing \nor deliberate handball\n\u2022\u2002Kicker illegally feinting at a penalty kick\nLaws of the Game 2025/26 | Notes and modifications\n\n32\nFollowing approval at the 131st Annual General Meeting of The IFAB held in \nLondon on 3rd March 2017, the Laws of the Game permit the use of return \nsubstitutes in youth, veterans, disability and grassroots football, subject to the \napproval of the competition\u2019s national FA, confederation or FIFA, whichever is \nappropriate. \nReference to return substitutions is found in:\nLaw 3. The Players\n3.2 Number of substitutions \u2013 Return substitutions\nThe use of return substitutions is only permitted in youth, veterans, disability \nand grassroots football, subject to the agreement of the national football \nassociation, confederation or FIFA.\nA \u2018return substitute\u2019 is a player who has already played in the match and has \nbeen substituted (a substituted player) and later in the match returns to play \nby replacing another player.\nApart from the dispensation for a substituted player to return to play in the \nmatch, all other provisions of Law 3 and the Laws of the Game apply to return \nsubstitutes. In particular, the substitution procedure outlined in Law 3 \nmust be followed.\nGuidelines for \nreturn substitutes \n\n33\n\n34\nIntroduction\nFollowing approval at the 138th Annual General Meeting (AGM) of The IFAB \nheld in Scotland on 2nd March 2024, the Laws of the Game allow competitions \nto permit the use of additional permanent concussion substitutions.\nAn additional permanent concussion substitution occurs when a player who \nhas an actual or suspected concussion is substituted and takes no further part \nin the match. This substitution does not count as one of the \u2018normal\u2019 permitted \nsubstitutions (or substitution opportunities, where applicable).\nReference to additional permanent concussion substitutions is found in:\nLaw 3. The Players \n3.2 Number of substitutions \u2013 Additional permanent concussion substitutions\nCompetitions may use additional permanent concussion substitutions in \naccordance with the protocol listed under \u2018Notes and modifications\u2019.\nNB: Although two different protocols were used during the trials, a single \nprotocol was approved at The IFAB AGM and must be used in its entirety.\nAdditional permanent \nconcussion substitutions \nprotocol\n\n35\nPrinciples\n\u2022\u2002Each team is permitted to use a maximum of one \u2018concussion substitute\u2019 in a \nmatch.\n\u2022\u2002A \u2018concussion substitution\u2019 may be made regardless of the number of \nsubstitutes already used.\n\u2022\u2002In competitions in which the number of named substitutes is the same as the \nmaximum number of \u2018normal substitutes\u2019 that can be used, the \u2018concussion \nsubstitute\u2019 can be a player who has previously been substituted and may be \nused at any time, regardless of the number of substitutes already used.\n\u2022\u2002When a \u2018concussion substitute\u2019 is used, the opposing team then has the \noption to use an \u2018additional substitute\u2019 for any reason.\nProcedure\n\u2022\u2002The substitution procedure operates in accordance with Law 3 \u2013 The Players \n(except as outlined otherwise below).\n\u2022\u2002A \u2018concussion substitution\u2019 may be made:\n\u2022 immediately after a concussion occurs or is suspected; \n\u2022 after an on-field assessment and/or an off-field assessment; or\n\u2022 at any other time when a concussion occurs or is suspected, including \nwhen a player has previously been assessed and has returned to the field \nof play.\n\u2022\u2002If a team decides to make a \u2018concussion substitution\u2019, the referee/fourth \nofficial is informed, ideally by using a substitution card/form of a different \ncolour.\n\u2022\u2002The player with concussion or suspected concussion is not permitted to take \nany further part in the match, including penalties (penalty shoot-out), and \nshould, where possible, be accompanied to the dressing room and/or a \nmedical facility.\n\u2022\u2002The opposing team is informed by the referee/fourth official that it has the \noption of using an \u2018additional substitute\u2019 and an \u2018additional substitution\u2019 \nopportunity, which may be used concurrently with the \u2018concussion \nsubstitution\u2019 made by the other team or at any time thereafter (except as \noutlined otherwise in the Laws of the Game).\nLaws of the Game 2025/26 | Notes and modifications\n\n36\nSubstitution opportunities\n\u2022\u2002Making a \u2018concussion substitution\u2019 is separate from any limit on the number \nof \u2018normal substitution\u2019 opportunities.\n\u2022\u2002However, if a team makes a \u2018normal substitution\u2019 at the same time as a \n\u2018concussion substitution\u2019, this will count as one of its \u2018normal substitution\u2019 \nopportunities.\n\u2022\u2002Once a team has used all its \u2018normal substitution\u2019 opportunities, it cannot use \na \u2018concussion substitution\u2019 to make a \u2018normal substitution\u2019.\n\u2022\u2002Where a team makes a \u2018concussion substitution\u2019, the opposing team can use \nan \u2018additional substitute\u2019 and receives an \u2018additional substitution\u2019 \nopportunity. This additional opportunity can be used only for the \u2018additional \nsubstitute\u2019 and not for a \u2018normal substitute\u2019.\nMatch officials\nThe referee and other match officials, especially the fourth official:\n\u2022\u2002are not part of a team\u2019s decision-making process as to whether a player \nshould be substituted or not, nor whether a player should be replaced by a \n\u2018normal substitute\u2019 or a \u2018concussion substitute\u2019;\n\u2022\u2002must not decide whether an actual or suspected injury qualifies for a \n\u2018concussion substitute\u2019 to be used;\n\u2022\u2002should give appropriate support where a player has an actual or suspected \ninjury, including by informing the team captain, coach and/or medical staff if \nthey suspect that a player needs to be assessed and/or treated;\n\u2022\u2002should support a decision by the team captain, coach and/or medical staff \nthat an injured player cannot continue playing, which may require the \nreferee to delay the restart until after the player has left the field of play; and\n\u2022\u2002must inform the appropriate authorities if there are concerns that a \n\u2018concussion substitution\u2019 has been made inappropriately.\n\n37\n\nLaws \nof the Game\n2025/26\n\nLaw\n1\n\nLaws of the Game 2025/26 | Law 1 | The Field of Play 41\n1. Field surface\nThe field of play must be a wholly natural or, if competition rules permit, \na wholly artificial playing surface except where competition rules permit an \nintegrated combination of artificial and natural materials (hybrid system).\nThe colour of artificial surfaces must be green.\nWhere artificial surfaces are used in competition matches between \nrepresentative teams of national football associations affiliated to FIFA or \ninternational club competition matches, the surface must meet the \nrequirements of the FIFA Quality Programme for Football Turf, unless special \ndispensation is given by The IFAB.\n2. Field markings\nThe field of play must be rectangular and marked with continuous lines which \nmust not be dangerous; artificial playing surface material may be used for the \nfield markings on natural fields if it is not dangerous. These lines belong to the \nareas of which they are boundaries.\nOnly the lines indicated in Law 1 are to be marked on the field of play. Where \nartificial surfaces are used, other lines are permitted provided they are a \ndifferent colour and clearly distinguishable from the football lines.\nThe two longer boundary lines are touchlines. The two shorter lines are \ngoal lines.\nThe field of play is divided into two halves by a halfway line, which joins the \nmidpoints of the two touchlines.\nThe centre mark is at the midpoint of the halfway line. A circle with a radius \nof 9.15 m (10 yds) is marked around it.\nThe Field of Play \n\n42\ngoal line min. 45 m (50 yds) / max. 90 m (100 yds)\ncorner area\ngoal area\npenalty area\n7.32 m (8 yds)\npenalty arc\npenalty mark\nflagpost (optional) corner flagpost (compulsory)\nmin. 90 m (100 yds) / max. 120 m (130 yds)\nradius \n9.15 m\n(10 yds)\ncentre mark halfway line\ncentre circle\n9.15 m (10 yds)\ntouchline\n11 m\n(12 yds)\n9.15 m\n(10 yds)\n16.5 m \n(18 yds)\n5.5 m\n(6 yds)\n16.5 m (18 yds) 5.5 m (6 yds) 9.15 m (10 yds)\noptional \nmark\nradius 1 m (1 yd)\n\u2022\u2002Measurements are from the outside of the lines as the lines are part\nof the area they enclose.\n\u2022\u2002The penalty mark is measured from the centre of the mark to the back edge \nof the goal line.\n\n43\nMarks may be made off the field of play 9.15 m (10 yds) from the corner arc \nat right angles to the goal lines and the touchlines.\nAll lines must be of the same width, which must not be more than 12 cm \n(5 ins). The goal lines must be of the same width as the goalposts and the \ncrossbar.\nA player who makes unauthorised marks on the field of play must be cautioned \nfor unsporting behaviour. If the referee notices this being done during \nthe match, the player is cautioned when the ball next goes out of play. \n3. Dimensions \nThe touchline must be longer than the goal line.\n\u2022\u2002Length (touchline):\nminimum 90 m (100 yds)\nmaximum 120 m (130 yds)\n\u2022\u2002 Length (goal line):\nminimum 45 m (50 yds)\nmaximum 90 m (100 yds)\nCompetitions may determine the length of the goal line and touchline within\nthe above dimensions.\n4. Dimensions for international matches\n\u2022\u2002Length (touchline):\nminimum 100 m (110 yds)\nmaximum 110 m (120 yds)\n\u2022\u2002 Length (goal line):\nminimum 64 m (70 yds)\nmaximum 75 m (80 yds)\nCompetitions may determine the length of the goal line and touchline within\nthe above dimensions.\nLaws of the Game 2025/26 | Law 1 | The Field of Play \n\n44\n5. The goal area\nTwo lines are drawn at right angles to the goal line, 5.5 m (6 yds) from the \ninside of each goalpost. These lines extend into the field of play for 5.5 m \n(6 yds) and are joined by a line drawn parallel with the goal line. The area \nbounded by these lines and the goal line is the goal area.\n6. The penalty area\nTwo lines are drawn at right angles to the goal line, 16.5 m (18 yds) from the \ninside of each goalpost. These lines extend into the field of play for 16.5 m \n(18 yds) and are joined by a line drawn parallel with the goal line. The area \nbounded by these lines and the goal line is the penalty area.\nWithin each penalty area, a penalty mark is made 11 m (12 yds) from the \nmidpoint between the goalposts.\nAn arc of a circle with a radius of 9.15 m (10 yds) from the centre of each \npenalty mark is drawn outside the penalty area.\n7. The corner area\nThe corner area is defined by a quarter circle with a radius of 1 m (1 yd) from \neach corner flagpost drawn inside the field of play.\ncorner area\nradius 1 m (1 yd)\nCorner flagpost is compulsory\nFlagpost to be not less than 1.5 m (5 ft) high, \nwith a non-pointed top\nLines to be not more \nthan 12 cm (5 ins) wide\n\n45\n8. Flagposts\nA flagpost, at least 1.5 m (5 ft) high, with a non-pointed top and a flag must \nbe placed at each corner. \nFlagposts may be placed at each end of the halfway line, at least 1 m (1 yd) \noutside the touchline.\n9. The technical area\nThe technical area relates to matches played in stadiums with a designated \nsitting area for team officials, substitutes and substituted players as outlined \nbelow:\n\u2022\u2002the technical area should only extend 1 m (1 yd) on either side of the \ndesignated seated area and up to a distance of 1 m (1 yd) from the touchline \n\u2022\u2002markings should be used to define the area\n\u2022\u2002the number of persons permitted to occupy the technical area is defined by \nthe competition rules\n\u2022\u2002the occupants of the technical area:\n\u2022 are identified before the start of the match in accordance with the \ncompetition rules\n\u2022 must behave in a responsible manner\n\u2022 must remain within its confines except in special circumstances, e.g. \na physiotherapist/doctor entering the field of play, with the referee\u2019s \npermission, to assess an injured player\n\u2022\u2002only one person at a time is authorised to convey tactical instructions from \nthe technical area\nLaws of the Game 2025/26 | Law 1 | The Field of Play \n\n46\n10. Goals\nA goal must be placed on the centre of each goal line.\nA goal consists of two vertical posts equidistant from the corner flagposts \nand joined at the top by a horizontal crossbar. The goalposts and crossbar must \nbe made of approved material and must not be dangerous. The goalposts and \ncrossbar of both goals must be the same shape, which must be square, \nrectangular, round, elliptical or a hybrid of these options. \nIt is recommended that all goals used in an official competition organised \nunder the auspices of FIFA or confederations meet the requirements of the \nFIFA Quality Programme for Football Goals.\nThe distance between the inside of the posts is 7.32 m (8 yds) and the distance \nfrom the lower edge of the crossbar to the ground is 2.44 m (8 ft). \nThe position of the goalposts in relation to the goal line must be in accordance \nwith the graphics.\nThe goalposts and the crossbar must be white and have the same width and \ndepth, which must not exceed 12 cm (5 ins).\nIf the crossbar becomes displaced or broken, play is stopped until it has been \nrepaired or replaced in position. Play is restarted with a dropped ball. If it \ncannot be repaired the match must be abandoned. A rope or any flexible or \ndangerous material may not replace the crossbar. \nNets may be attached to the goals and the ground behind the goal; they must \nbe properly supported and must not interfere with the goalkeeper. \nSafety\nGoals (including portable goals) must be firmly secured to the ground.\n11. Goal line technology (GLT)\nGLT systems may be used to verify whether a goal has been scored to support \nthe referee\u2019s decision.\nThe use of GLT must be stipulated in the competition rules.\n\n47\n2.44 m (\n8 ft)\nThe position of the goalposts \nin relation to the goal line must be in \naccordance with the graphics below.\n7.32 m\n7.32 m\n7.32 m\n7.32 m\n7.32 m (8 yds)\n\n48\nPrinciples of GLT\nGLT applies solely to the goal line and is only used to determine whether a goal \nhas been scored.\nThe indication of whether a goal has been scored must be immediate and \nautomatically confirmed within one second by the GLT system only to the match \nofficials (via the referee\u2019s watch, by vibration and visual signal, and/or via the \nreferee\u2019s earpiece/headset); it may also be sent to the video operation room (VOR).\nRequirements and specifications of GLT\nIf GLT is used in competition matches, the competition organisers must ensure \nthat the system (including any potentially permitted modifications to the goal \nframe or technology in the ball) meets the requirements of the FIFA Quality \nProgramme for GLT.\nWhere GLT is used, the referee must test the technology\u2019s functionality before \nthe match as set out in the Testing Manual. If the technology does not function \nin accordance with the Testing Manual, the referee must not use the GLT \nsystem and must report this to the appropriate authorities.\n12. Commercial advertising\nNo form of commercial advertising, whether real or virtual, is permitted on \nthe field of play, on the ground within the area enclosed by the goal nets, the \ntechnical area or the referee review area (RRA), or on the ground within 1 m \n(1 yd) of the boundary lines from the time the teams enter the field of play until \nthey have left it at half-time and from the time the teams re-enter the field of \nplay until the end of the match. Advertising is not permitted on the goals, nets, \nflagposts or their flags and no extraneous equipment (cameras, microphones, \netc.) may be attached to these items.\nIn addition, upright advertising must be at least:\n\u2022\u20021 m (1 yd) from the touchlines\n\u2022\u2002the same distance from the goal line as the depth of the goal net\n\u2022\u20021 m (1 yd) from the goal net\n\n49\n13. Logos and emblems\nThe reproduction, whether real or virtual, of representative logos or emblems \nof FIFA, confederations, national football associations, competitions, clubs or \nother bodies is forbidden on the field of play, the goal nets and the areas they \nenclose, the goals, and the flagposts during playing time. They are permitted on \nthe flags on the flagposts.\n14. Video assistant referees (VARs) \nIn matches using VARs there must be a video operation room (VOR) and\nat least one referee review area (RRA).\nVideo operation room (VOR)\nThe VOR is where the video assistant referee (VAR), assistant VAR (AVAR) \nand replay operator (RO) work; it may be in/close to the stadium or at a more \ndistant location. Only authorised persons are permitted to enter the VOR or \ncommunicate with the VAR, AVAR and RO during the match.\nA player, substitute, substituted player or team official who enters the VOR will \nbe sent off.\nReferee review area (RRA)\nIn matches using VARs there must be at least one RRA where the referee \nundertakes an \u2018on-field review\u2019 (OFR). The RRA must be:\n\u2022\u2002in a visible location outside the field of play\n\u2022\u2002clearly marked\nA player, substitute, substituted player or team official who enters the RRA will \nbe cautioned. \nLaws of the Game 2025/26 | Law 1 | The Field of Play \n\nLaw\n2\n\n51\n1. Qualities and measurements\nAll balls must be:\n\u2022\u2002spherical\n\u2022\u2002made of suitable material \n\u2022\u2002of a circumference of between 68 cm (27 ins) and 70 cm (28 ins)\n\u2022\u2002between 410 g (14 oz) and 450 g (16 oz) in weight at the start of the match\n\u2022\u2002of a pressure equal to 0.6\u20131.1 atmosphere (600 \u20131,100 g/cm2) at sea level \n(8.5lbs/sq in\u201315.6 lbs/sq in)\nAll balls used in matches played in an official competition organised under the \nauspices of FIFA or confederations must meet the requirements and bear one \nof the marks of the FIFA Quality Programme for Footballs.\nEach mark indicates that the ball has been officially tested and meets the \nspecific technical requirements for that mark which are additional to the \nminimum specifications stipulated in Law 2 and must be approved by \nThe IFAB. \nNational FA competitions may require the use of balls bearing one of these \nmarks.\nIn matches played in an official competition organised under the auspices \nof FIFA, confederations or national FAs, no form of commercial advertising is \npermitted on the ball, except for the logo/emblem of the competition, the \ncompetition organiser and the authorised manufacturer\u2019s trademark. The \ncompetition regulations may restrict the size and number of such markings.\nThe Ball\nLaws of the Game 2025/26 | Law 2 | The Ball \n\n52\n2. Replacement of a defective ball\nIf the ball becomes defective:\n\u2022\u2002play is stopped and\n\u2022\u2002restarted with a dropped ball\nIf the ball becomes defective at a kick-off, goal kick, corner kick, free kick, \npenalty kick or throw-in, the restart is retaken.\nIf the ball becomes defective during a penalty kick or penalties (penalty \nshoot-out) as it moves forward and before it touches a player, crossbar or \ngoalposts, the penalty kick is retaken.\nThe ball may not be changed during the match without the referee\u2019s \npermission.\n3. Additional balls\nAdditional balls which meet the requirements of Law 2 may be placed around \nthe field of play and their use is under the referee\u2019s control.\n\n53\n\nLaw\n3\n\n55\nThe Players\n1. Number of players\nA match is played by two teams, each with a maximum of eleven players; \none must be the goalkeeper. A match may not start or continue if either team \nhas fewer than seven players.\nIf a team has fewer than seven players because one or more players has \ndeliberately left the field of play, the referee is not obliged to stop play and \nthe advantage may be played, but the match must not resume after the ball has \ngone out of play if a team does not have the minimum number of seven players.\nIf the competition rules state that all players and substitutes must be named \nbefore kick-off and a team starts a match with fewer than eleven players, \nonly the players and substitutes named on the team list may take part in the \nmatch upon their arrival.\n2. Number of substitutions\nOfficial competitions\nThe number of substitutes, up to a maximum of five, which may be used in \nany match played in an official competition will be determined by FIFA, \nthe confederation or the national football association. For men\u2019s and women\u2019s \ncompetitions involving the 1st teams of clubs in the top division or senior \u2018A\u2019 \ninternational teams where competition rules permit a maximum of five \nsubstitutes to be used, each team:\n\u2022\u2002has a maximum of three substitution opportunities*\n\u2022\u2002may additionally make substitutions at half-time\n*Where both teams make a substitution at the same time, this will count as a \nused substitution opportunity for both teams. Multiple substitutions (and \nrequests) by a team during the same stoppage in play count as one used \nsubstitution opportunity.\nLaws of the Game 2025/26 | Law 3 | The Players\n\n56\nExtra time\n\u2022\u2002If a team has not used the maximum number of substitutes and/or \nsubstitution opportunities, any unused substitutes and substitution \nopportunities may be used in extra time\n\u2022\u2002Where competition rules permit teams to use one additional substitute in \nextra time, each team will have one additional substitution opportunity\n\u2022\u2002Substitutions may also be made in the period between full-time and the start \nof extra time, and at half-time in extra time \u2013 these do not count as used \nsubstitution opportunities\nThe competition rules must state: \n\u2022\u2002how many substitutes may be named, from three to a maximum of fifteen\n\u2022\u2002whether one additional substitute may be used when a match goes into extra \ntime (whether or not the team has already used the full number of permitted \nsubstitutes)\nOther matches\nIn senior \u2018A\u2019 international team matches, a maximum of fifteen substitutes may \nbe named of which a maximum of six may be used.\nIn all other matches, a greater number of substitutes may be used provided \nthat: \n\u2022\u2002the teams reach agreement on a maximum number\n\u2022\u2002the referee is informed before the match\nIf the referee is not informed, or if no agreement is reached before the match, \neach team is allowed a maximum of six substitutes.\nReturn substitutions\nThe use of return substitutions is only permitted in youth, veterans, disability \nand grassroots football, subject to the agreement of the national football \nassociation, confederation or FIFA.\nAdditional permanent concussion substitutions\nCompetitions may use additional permanent concussion substitutions in \naccordance with the protocol listed under \u2018Notes and modifications\u2019.\n\n57\n3. Substitution procedure\nThe names of the substitutes must be given to the referee before the start of the \nmatch. Any substitute not named by this time may not take part in the match. \nTo replace a player with a substitute, the following must be observed:\n\u2022\u2002the referee must be informed before any substitution is made\n\u2022\u2002the player being substituted:\n\u2022 receives the referee\u2019s permission to leave the field of play, unless already \noff the field, and must leave by the nearest point on the boundary line \nunless the referee indicates that the player may leave directly and \nimmediately at the halfway line or another point (e.g. for safety/security \nor injury) \n\u2022 must go immediately to the technical area or dressing room and takes no \nfurther part in the match, except where return substitutions are permitted\n\u2022\u2002if a player who is to be substituted refuses to leave, play continues\nThe substitute only enters:\n\u2022\u2002during a stoppage in play\n\u2022\u2002at the halfway line\n\u2022\u2002after the player being replaced has left \n\u2022\u2002after receiving a signal from the referee\nThe substitution is completed when a substitute enters the field of play; \nfrom that moment, the replaced player becomes a substituted player and \nthe substitute becomes a player and can take any restart.\nAll substituted players and substitutes are subject to the referee\u2019s authority, \nwhether they play or not.\n4. Changing the goalkeeper\nAny of the players may change places with the goalkeeper if:\n\u2022\u2002the referee is informed before the change is made\n\u2022\u2002the change is made during a stoppage in play \nLaws of the Game 2025/26 | Law 3 | The Players\n\n58\n5. Offences and sanctions\nIf a named substitute starts a match instead of a named player and the \nreferee is not informed of this change:\n\u2022\u2002the referee allows the named substitute to continue playing\n\u2022\u2002no disciplinary action may be taken against the named substitute\n\u2022\u2002the named player can become a named substitute\n\u2022\u2002the number of substitutions is not reduced\n\u2022\u2002the referee reports the incident to the appropriate authorities\nIf a substitution is made during the half-time interval or before extra time, \nthe procedure must be completed before the match restarts. If the referee is \nnot informed, the named substitute may continue to play, no disciplinary \naction is taken and the matter is reported to the appropriate authorities.\nIf a player changes places with the goalkeeper without the referee\u2019s \npermission, the referee:\n\u2022\u2002allows play to continue\n\u2022\u2002cautions both players when the ball is next out of play but not if the change \noccurred during half-time (including half-time of extra time) or the period \nbetween the end of the match and the start of extra time and/or penalties \n(penalty shoot-out)\nFor any other offences:\n\u2022\u2002the players are cautioned\n\u2022\u2002play is restarted with an indirect free kick, from the position of the ball when \nplay was stopped\n6. Players and substitutes sent off\nA player who is sent off: \n\u2022\u2002before submission of the team list cannot be named on the team list in \nany capacity\n\u2022\u2002after being named on the team list and before kick-off may be replaced by a \nnamed substitute, who cannot be replaced; the number of substitutions the \nteam can make is not reduced\n\u2022\u2002after the kick-off cannot be replaced\n\n59\nA named substitute who is sent off before or after the kick-off may not be \nreplaced.\n7. Extra persons on the field of play\nThe coach and other officials named on the team list (with the exception of \nplayers or substitutes) are team officials. Anyone not named on the team list as\na player, substitute or team official is an outside agent.\nIf a team official, substitute, substituted or sent-off player or outside agent \nenters the field of play, the referee must:\n\u2022\u2002only stop play if there is interference with play\n\u2022\u2002have the person removed when play stops\n\u2022\u2002take appropriate disciplinary action\nIf play is stopped and the interference was by:\n\u2022\u2002a team official, substitute, substituted or sent-off player, play restarts with a\ndirect free kick or penalty kick\n\u2022\u2002an outside agent, play restarts with a dropped ball\nIf a ball is going into the goal and the interference does not prevent a defending \nplayer playing the ball, the goal is awarded if the ball enters the goal (even if \ncontact was made with the ball) unless the interference was by the attacking \nteam.\n8. Player outside the field of play\nIf a player who requires the referee\u2019s permission to re-enter the field of play \nre-enters without the referee\u2019s permission, the referee must:\n\u2022\u2002stop play (not immediately if the player does not interfere with play \nor a match official or if the advantage can be applied)\n\u2022\u2002caution the player for entering the field of play without permission\nIf the referee stops play, it must be restarted:\n\u2022\u2002with a direct free kick from the position of the interference\n\u2022\u2002with an indirect free kick from the position of the ball when play was \nstopped if there was no interference\nLaws of the Game 2025/26 | Law 3 | The Players\n\n60\nA player who crosses a boundary line as part of a playing movement does \nnot commit an offence.\n9. Goal scored with an extra person on the field of play\nIf, after a goal is scored, the referee realises, before play restarts, that an extra \nperson was on the field of play when the goal was scored, and that person \ninterfered with play:\n\u2022\u2002the referee must disallow the goal if the extra person was:\n\u2022 a player, substitute, substituted player, sent-off player or team official of \nthe team that scored the goal; play is restarted with a direct free kick from \nthe position of the extra person\n\u2022 an outside agent who interfered with play unless a goal results as outlined \nabove in \u2018Extra persons on the field of play\u2019; play is restarted with a \ndropped ball\n\u2022\u2002the referee must allow the goal if the extra person was:\n\u2022 a player, substitute, substituted player, sent-off player or team official of \nthe team that conceded the goal\n\u2022 an outside agent who did not interfere with play\nIn all cases, the referee must have the extra person removed from the field \nof play.\nIf, after a goal is scored and play has restarted, the referee realises an extra \nperson was on the field of play when the goal was scored, the goal cannot be\ndisallowed. If the extra person is still on the field the referee must:\n\u2022\u2002stop play\n\u2022\u2002have the extra person removed\n\u2022\u2002restart with a dropped ball or free kick as appropriate \nThe referee must report the incident to the appropriate authorities.\n\n61\n10. Team captain \nEach team must have a captain on the field of play who wears an identifying \narmband. The team captain has no special status or privileges but has a degree \nof responsibility for the behaviour of the team.\nCompetitions may implement the \u2018Only the captain\u2019 guidelines listed under \n\u2018Notes and modifications\u2019.\nLaws of the Game 2025/26 | Law 3 | The Players\n\nLaw\n4\n\nLaws of the Game 2025/26 | Law 4 | The Players\u2019 Equipment 63\n1. Safety\nA player must not use equipment or wear anything that is dangerous.\nAll items of jewellery (necklaces, rings, bracelets, earrings, leather bands, \nrubber bands, etc.) are forbidden and must be removed. Using tape to cover \njewellery is not permitted.\nThe players must be inspected before the start of the match and substitutes \nbefore they enter the field of play. If a player is wearing or using unauthorised/\ndangerous equipment or jewellery, the referee must order the player to:\n\u2022\u2002remove the item\n\u2022\u2002leave the field of play at the next stoppage if the player is unable or unwilling \nto comply\nA player who refuses to comply or wears the item again must be cautioned.\n2. Compulsory equipment \nThe compulsory equipment of a player comprises the following separate items:\n\u2022\u2002a shirt with sleeves\n\u2022\u2002shorts\n\u2022\u2002socks \u2013 tape or any material applied or worn externally must be the same \ncolour as that part of the sock it is applied to or covers\n\u2022\u2002shinguards \u2013 these must be made of a suitable material and be of an \nappropriate size to provide reasonable protection and be covered by the \nsocks. Players are responsible for the size and suitability of their shinguards\n\u2022\u2002footwear\nThe team captain must wear the armband issued or authorised by the relevant \ncompetition organiser, or a single-coloured armband that may also have the \nThe Players\u2019 Equipment\n\n64\nword \u2018captain\u2019 or the letter \u2018C\u2019 or a translation thereof, which should also be \na single colour (see also \u2018General modifications\u2019).\nA player whose footwear or shinguard is lost accidentally must replace it as \nsoon as possible and no later than when the ball next goes out of play; \nif before doing so the player plays the ball and/or scores a goal, the goal is \nawarded. \n3. Colours\n\u2022\u2002The two teams must wear colours that distinguish them from each other \nand the match officials \n\u2022\u2002Each goalkeeper must wear colours that are distinguishable from the other \nplayers and the match officials\n\u2022\u2002If the two goalkeepers\u2019 shirts are the same colour and neither has another \nshirt, the referee allows the match to be played\nUndershirts must be:\n\u2022\u2002a single colour which is the same colour as the main colour of the shirt sleeve \nor\n\u2022\u2002a pattern/colours which exactly replicate(s) the shirt sleeve\nUndershorts/tights must be the same colour as the main colour of the shorts or \nthe lowest part of the shorts \u2013 players of the same team must wear the same \ncolour.\n4. Other equipment\nNon-dangerous protective equipment, for example gloves, headgear, facemasks \nand knee and arm protectors made of soft, lightweight padded material is \npermitted, as are goalkeepers\u2019 caps and sports spectacles. Goalkeepers may \nwear tracksuit bottoms.\nHead covers \nWhere head covers (excluding goalkeepers\u2019 caps) are worn, they must:\n\n65\n\u2022\u2002be black or the same main colour as the shirt (provided that the players of \nthe same team wear the same colour)\n\u2022\u2002be in keeping with the professional appearance of the player\u2019s equipment\n\u2022\u2002not be attached to the shirt\n\u2022\u2002not be dangerous to the player wearing it or any other player (e.g. opening/\nclosing mechanism around neck)\n\u2022\u2002not have any part(s) extending out from the surface (protruding elements)\nElectronic communication\nPlayers (including substitutes/substituted and sent-off players) are not \npermitted to wear or use any form of electronic or communication equipment \n(except where EPTS is allowed). The use of any form of electronic \ncommunication by team officials is permitted where it directly relates to player \nwelfare or safety or for tactical/coaching reasons but only small, mobile, \nhandheld equipment (e.g. microphone, headphone, earpiece, mobile phone/\nsmartphone, smartwatch, tablet, laptop) may be used. A team official who uses \nunauthorised equipment or who behaves in an inappropriate manner as a \nresult of the use of electronic or communication equipment will be sent off.\nElectronic performance and tracking systems (EPTS) \nWhere wearable technology (WT) as part of electronic performance and \ntracking systems (EPTS) is used in matches played in an official competition \norganised under the auspices of FIFA, confederations or national football \nassociations, the competition organiser must ensure that the technology \nattached to the players\u2019 equipment is not dangerous and meets the \nrequirements for wearable EPTS under the FIFA Quality Programme for EPTS.\nWhere EPTS are provided by the match or competition organiser, it is the \nresponsibility of that match or competition organiser to ensure that the \ninformation and data transmitted from EPTS to the technical area during \nmatches played in an official competition are reliable and accurate. \nThe FIFA Quality Programme for EPTS supports competition organisers with \nthe approval process of reliable and accurate electronic performance and \ntracking systems.\nLaws of the Game 2025/26 | Law 4 | The Players\u2019 Equipment\n\n66\n5. Slogans, statements, images and advertising\nEquipment must not have any political, religious or personal slogans, statements \nor images. Players must not reveal undergarments that show political, religious, \npersonal slogans, statements or images, or advertising other than the \nmanufacturer\u2019s logo. For any offence the player and/or the team will be \nsanctioned by the competition organiser, national football association\nor by FIFA.\nPrinciples\n\u2022\u2002Law 4 applies to all equipment (including clothing) worn by players, \nsubstitutes and substituted players; its principles also apply to all team \nofficials in the technical area\n\u2022\u2002The following are (usually) permitted:\n\u2022 the player\u2019s number, name, team crest/logo, initiative slogans/emblems \npromoting the game of football, respect and integrity as well as any \nadvertising permitted by competition rules or national FA, confederation \nor FIFA regulations\n\u2022 the facts of a match: teams, date, competition/event, venue\n\u2022\u2002Permitted slogans, statements or images should be confined to the shirt front \nand/or armband\n\u2022\u2002In some cases, the slogan, statement or image might only appear on the \ncaptain\u2019s armband\nInterpreting the Law\nWhen interpreting whether a slogan, statement or image is permissible, note \nshould be taken of Law 12 (Fouls and Misconduct), which requires the referee \nto take action against a player who is guilty of:\n\u2022\u2002using offensive, insulting or abusive language and/or action(s)\n\u2022\u2002acting in a provocative, derisory or inflammatory way\nAny slogan, statement or image which falls into any of these categories is\nnot permitted. \nWhilst \u2018religious\u2019 and \u2018personal\u2019 are relatively easily defined, \u2018political\u2019 is less clear \nbut slogans, statements or images related to the following are not permitted:\n\n67\n\u2022\u2002any person(s), living or dead (unless part of the official competition name)\n\u2022\u2002any local, regional, national or international political party/organisation/\ngroup, etc.\n\u2022\u2002any local, regional or national government or any of its departments,\noffices or functions\n\u2022\u2002any organisation which is discriminatory \n\u2022\u2002any organisation whose aims/actions are likely to offend a notable\nnumber of people\n\u2022\u2002any specific political act/event\nWhen commemorating a significant national or international event, the \nsensibilities of the opposing team (including its supporters) and the general \npublic should be carefully considered. \nCompetition rules may contain further restrictions/limitations, particularly\nin relation to the size, number and position of permitted slogans, statements \nand images. It is recommended that disputes relating to slogans, statements or \nimages be resolved prior to a match/competition taking place.\n6. Offences and sanctions\nFor any offence, play need not be stopped and the player:\n\u2022\u2002is instructed by the referee to leave the field of play to correct the equipment\n\u2022\u2002leaves when play stops, unless the equipment has already been corrected\nA player who leaves the field of play to correct or change equipment must:\n\u2022\u2002have the equipment checked by a match official before being allowed to \nre-enter\n\u2022\u2002only re-enter with the referee\u2019s permission (which may be given during play)\nA player who enters without permission must be cautioned, and if play is \nstopped to issue the caution, an indirect free kick is awarded from the position \nof the ball when play was stopped, unless there was interference, in which case \na direct free kick (or penalty kick) is awarded from the position of the \ninterference.\nLaws of the Game 2025/26 | Law 4 | The Players\u2019 Equipment\n\nLaw\n5\n\nLaws of the Game 2025/26 | Law 5 | The Referee 69\n1. The authority of the referee\nEach match is controlled by a referee who has full authority to enforce \nthe Laws of the Game in connection with the match.\n2. Decisions of the referee\nDecisions will be made to the best of the referee\u2019s ability according to the Laws \nof the Game and the \u2018spirit of the game\u2019 and will be based on the opinion of the \nreferee, who has the discretion to take appropriate action within the \nframework of the Laws of the Game.\nThe decisions of the referee regarding facts connected with play, including \nwhether or not a goal is scored and the result of the match, are final. The \ndecisions of the referee, and all other match officials, must always be respected.\nThe referee may not change a restart decision on realising that it is incorrect or \non the advice of another match official if play has restarted or the referee has\nsignalled the end of the first or second half (including extra time) and left the\nfield of play or abandoned the match. However, if at the end of the half, the \nreferee leaves the field of play to go to the referee review area (RRA) or to \ninstruct the players to return to the field of play, this does not prevent a \ndecision being changed for an incident which occurred before the end of the \nhalf.\nExcept as outlined in Law 12.3 and the VAR protocol, a disciplinary sanction \nmay only be issued after play has restarted if another match official had \nidentified and attempted to communicate the offence to the referee before play \nrestarted; the restart associated with the sanction does not apply.\nIf a referee is incapacitated, play may continue under the supervision of the \nother match officials until the ball is next out of play. \nThe Referee\n\n70\n3. Powers and duties\nThe referee:\n\u2022\u2002enforces the Laws of the Game\n\u2022\u2002controls the match in cooperation with the other match officials\n\u2022\u2002acts as timekeeper, keeps a record of the match and provides the appropriate \nauthorities with a match report, including information on disciplinary action \nand any other incidents that occurred before, during or after the match\n\u2022\u2002supervises and/or indicates the restart of play\nAdvantage\n\u2022\u2002allows play to continue when an offence occurs and the non-offending team \nwill benefit from the advantage, and penalises the offence if the anticipated \nadvantage does not ensue at that time or within a few seconds\nDisciplinary action\n\u2022\u2002punishes the more serious offence, in terms of sanction, restart, physical \nseverity and tactical impact, when more than one offence occurs \nat the same time\n\u2022\u2002takes disciplinary action against players guilty of cautionable and \nsending-off offences\n\u2022\u2002has the authority to take disciplinary action from entering the field of play \nfor the pre-match inspection until leaving the field of play after the match \nends (including penalties (penalty shoot-out)). If, before entering the field of \nplay at the start of the match, a player commits a sending-off offence, the \nreferee has the authority to prevent the player taking part in the match \n(see Law 3.6); the referee will report any other misconduct\n\u2022\u2002has the power to show yellow or red cards and, where competition rules \npermit, temporarily dismiss a player, from entering the field of play at the \nstart of the match until after the match has ended, including during the \nhalf-time interval, extra time and penalties (penalty shoot-out)\n\u2022\u2002takes action against team officials who fail to act in a responsible manner \nand warns or shows a yellow card for a caution or a red card for a \nsending-off from the field of play and its immediate surrounds, including the \ntechnical area; if the offender cannot be identified, the senior coach present \n\n71\nin the technical area will receive the sanction. A medical team official who \ncommits a sending-off offence may remain if the team has no other medical \nperson available, and act if a player needs medical attention\n\u2022\u2002acts on the advice of other match officials regarding incidents that the \nreferee has not seen\nInjuries\n\u2022\u2002allows play to continue until the ball is out of play if a player is only \nslightly injured\n\u2022\u2002stops play if a player is seriously injured and ensures that the player is \nremoved from the field of play. An injured player may not be treated on the \nfield of play and may only re-enter after play has restarted; if the ball is in \nplay, re-entry must be from the touchline but if the ball is out of play, it may \nbe from any boundary line. Exceptions to the requirement to leave the field \nof play are only when:\n\u2022 a goalkeeper is injured\n\u2022 a goalkeeper and an outfield player have collided and need attention\n\u2022 players from the same team have collided and need attention\n\u2022 a severe injury has occurred\n\u2022 a player is injured as the result of a physical offence for which\nthe opponent is cautioned or sent off (e.g. reckless or serious foul\nchallenge), if the assessment/treatment is completed quickly\n\u2022 a penalty kick has been awarded and the injured player will be the kicker\n\u2022\u2002ensures that any player bleeding leaves the field of play. The player may \nonly re-enter on receiving a signal from the referee, who must be satisfied \nthat the bleeding has stopped and there is no blood on the equipment \n\u2022\u2002if the referee has authorised the doctors and/or stretcher bearers to enter \nthe field of play, the player must leave on a stretcher or on foot. A player who \ndoes not comply must be cautioned for unsporting behaviour \n\u2022\u2002if the referee has decided to caution or send off a player who is injured and \nhas to leave the field of play for treatment, the card must be shown before \nthe player leaves \n\u2022\u2002if play has not been stopped for another reason, or if an injury suffered by \na player is not the result of an offence, play is restarted with a dropped ball \nLaws of the Game 2025/26 | Law 5 | The Referee\n\n72\nOutside interference \n\u2022\u2002stops, suspends or abandons the match for any offences or because of \noutside interference e.g. if:\n\u2022 the floodlights are inadequate\n\u2022 an object thrown by a spectator hits a match official, a player or team \nofficial, the referee may allow the match to continue, or stop, suspend or \nabandon it depending on the severity of the incident\n\u2022 a spectator blows a whistle which interferes with play \u2013 play is stopped \nand restarted with a dropped ball \n\u2022 an extra ball, other object or animal enters the field of play during the \nmatch, the referee must:\n\u2013 stop play (and restart with a dropped ball) only if it interferes with play \n\u2013 unless the ball is going into the goal and the interference does not \nprevent a defending player playing the ball; the goal is awarded if the \nball enters the goal (even if contact was made with the ball) unless the \ninterference was by the attacking team\n\u2013 allow play to continue if it does not interfere with play and have it \nremoved at the earliest possible opportunity\n\u2022\u2002allows no unauthorised persons to enter the field of play\n4. Video assistant referee (VAR) \nThe use of video assistant referees (VARs) is only permitted where the match/\ncompetition organiser has fulfilled all Implementation Assistance and Approval \nProgramme (IAAP) requirements as set out in FIFA\u2019s IAAP documents, and has \nreceived written permission from FIFA.\nThe referee may be assisted by a video assistant referee (VAR) only in the event \nof a \u2018clear and obvious error\u2019 or \u2018serious missed incident\u2019 in relation to:\n\u2022\u2002goal/no goal\n\u2022\u2002penalty/no penalty\n\u2022\u2002direct red card (not second caution)\n\u2022\u2002mistaken identity when the referee cautions or sends off the wrong player of \nthe offending team\n\n73\nThe assistance from the video assistant referee (VAR) will relate to using \nreplay(s) of the incident. The referee will make the final decision which may be \nbased solely on the information from the VAR and/or the referee reviewing the \nreplay footage directly (\u2018on-field review\u2019).\nExcept for a \u2018serious missed incident\u2019, the referee (and where relevant other \n\u2018on-field\u2019 match officials) must always make a decision (including a decision \nnot to penalise a potential offence); this decision does not change unless it is a \n\u2018clear and obvious error\u2019.\nReviews after play has restarted\nIf play has stopped and restarted, the referee may only undertake a \u2018review\u2019,\nand take the appropriate disciplinary sanction, for mistaken identity or for a \npotential sending-off offence relating to violent conduct, spitting, biting or \nextremely offensive, insulting and/or abusive action(s).\n5. Referee\u2019s equipment\nCompulsory equipment\nReferees must have the following equipment:\n\u2022\u2002Whistle(s)\n\u2022\u2002Watch(es)\n\u2022\u2002Red and yellow cards\n\u2022\u2002Notebook (or other means of keeping a record of the match)\nOther equipment\nReferees may be permitted to use:\n\u2022\u2002Equipment for communicating with other match officials \u2013 buzzer/beep\nflags, headsets etc.\n\u2022\u2002EPTS or other fitness monitoring equipment\nReferees and other \u2018on-field\u2019 match officials are prohibited from wearing \njewellery or any other electronic equipment, including cameras.\nLaws of the Game 2025/26 | Law 5 | The Referee\n\n74\n6. Referee signals\nRefer to graphics for approved referee signals.\nIndirect free kick FREE KICK\nGOAL KICK\nOFFSIDE\nPENALTY KICK\nPenalty kick\nDirect free kick\n\n75\nAdvantage (1) \nLaws of the Game 2025/26 | Law 5 | The Referee\nAdvantage (2) \nCK\nCorner kick Goal kick\nCORNER KICK GOAL KICK\nOFFSIDE\nCORNER KICK GOAL KICK \nOFFSIDE\n\n76\nRed and yellow card\n\u2022 Check \u2013 \u001fnger to ear, o\nCheck: finger to ear, \nother hand/arm extended\nCountdown for the last five seconds of the \neight-second restriction on goalkeepers \ncontrolling the ball with their hand(s)/arm(s)\nReview: \u2018TV signal\u2019 \nReview \u2013 TV Signal\n\u2022 Check \u2013 finger to ear, other hand/arm ex\n\n77\n7. Liability of match officials\nA referee or other match official is not held liable for:\n\u2022\u2002any kind of injury suffered by a player, official or spectator\n\u2022\u2002any damage to property of any kind\n\u2022\u2002any other loss suffered by any individual, club, company, association or other \nbody, which is due or which may be due to any decision taken under the \nterms of the Laws of the Game or in respect of the normal procedures \nrequired to hold, play and control a match\nSuch decisions may include a decision:\n\u2022\u2002that the condition of the field of play or its surrounds or that the weather \nconditions are such as to allow or not to allow a match to take place\n\u2022\u2002to abandon a match for whatever reason\n\u2022\u2002as to the suitability of the field equipment and ball used during a match\n\u2022\u2002to stop or not to stop a match due to spectator interference or any problem \nin spectator areas\n\u2022\u2002to stop or not to stop play to allow an injured player to be removed from the \nfield of play for treatment\n\u2022\u2002to require an injured player to be removed from the field of play for \ntreatment\n\u2022\u2002to allow or not to allow a player to wear certain clothing or equipment \n\u2022\u2002where the referee has the authority, to allow or not to allow any persons \n(including team or stadium officials, security officers, photographers or \nother media representatives) to be present in the vicinity of the field of play\n\u2022\u2002any other decision taken in accordance with the Laws of the Game or in \nconformity with their duties under the terms of FIFA, confederation, national \nfootball association or competition rules or regulations under which the \nmatch is played\nLaws of the Game 2025/26 | Law 5 | The Referee\n\nLaw\n6\n\nLaws of the Game 2025/26 | Law 6 | The Other Match Officials 79\nOther match officials (two assistant referees, a fourth official, two additional \nassistant referees, a reserve assistant referee, a video assistant referee (VAR) \nand at least one assistant VAR (AVAR)) may be appointed to matches. They will \nassist the referee in controlling the match in accordance with the Laws of the \nGame but the final decision will always be taken by the referee.\nThe referee, assistant referees, fourth official, additional assistant referees and \nreserve assistant referee are the \u2018on-field\u2019 match officials.\nThe VAR and AVAR are the \u2018video\u2019 match officials (VMOs) and assist the referee \nin accordance with the Laws of the Game and the VAR protocol.\nThe match officials operate under the direction of the referee. In the event\nof undue interference or improper conduct, the referee will relieve them of \ntheir duties and make a report to the appropriate authorities.\nThe other \u2018on-field\u2019 match officials assist the referee with offences when they \nhave a clearer view than the referee and they must submit a report to the \nappropriate authorities on any serious misconduct or other incident that \noccurred out of the view of the referee and the other match officials. They must \nadvise the referee and other match officials of any report being made.\nThe \u2018on-field\u2019 match officials assist the referee with inspecting the field of play,\nthe balls and players\u2019 equipment (including if problems have been resolved)\nand maintaining records of time, goals, misconduct etc.\nCompetition rules must state clearly who replaces a match official who is\nunable to start or continue and any associated changes. In particular, it must\nbe clear whether, if the referee is unable to start or continue, the fourth official \nor the senior assistant referee or senior additional assistant referee takes over.\nMatch Officials\nThe Other\n\n80\n1. Assistant referees\nThey indicate when:\n\u2022\u2002the whole of the ball leaves the field of play and which team is entitled \nto a corner kick, goal kick or throw-in\n\u2022\u2002a player in an offside position may be penalised\n\u2022\u2002a substitution is requested\n\u2022\u2002at penalty kicks, the goalkeeper moves off the goal line before the ball is \nkicked and if the ball crosses the line; if additional assistant referees have \nbeen appointed, the assistant referee takes a position in line with the penalty\nmark\nThe assistant referee\u2019s assistance also includes monitoring the substitution \nprocedure.\nThe assistant referee may enter the field of play to help control the 9.15m \n(10 yards) distance.\n2. Fourth official\nThe fourth official\u2019s assistance also includes:\n\u2022\u2002supervising the substitution procedure\n\u2022\u2002checking a player\u2019s/substitute\u2019s equipment\n\u2022\u2002the re-entry of a player following a signal/approval from the referee\n\u2022\u2002supervising the replacement balls\n\u2022\u2002indicating the minimum amount of additional time the referee intends\nto play at the end of each half (including extra time)\n\u2022\u2002informing the referee of irresponsible behaviour by any technical area \noccupant \n\n81\n3. Additional assistant referees\nThe additional assistant referees may indicate:\n\u2022\u2002when the whole of the ball passes over the goal line, including when \na goal is scored\n\u2022\u2002which team is entitled to a corner kick or goal kick\n\u2022\u2002whether, at penalty kicks, the goalkeeper moves off the goal line before \nthe ball is kicked and if the ball crosses the line\n4. Reserve assistant referee\nA reserve assistant referee may replace an assistant referee, fourth official or \nadditional assistant referee who is unable to continue, and may also assist the \nreferee in the same way as the other \u2018on-field\u2019 match officials.\n5. Video match officials \nA video assistant referee (VAR) is a match official who may assist the referee to \nmake a decision using replay footage only for a \u2018clear and obvious error\u2019 or\n\u2018serious missed incident\u2019 relating to a goal/no goal, penalty/no penalty, direct\nred card (not a second caution) or a case of mistaken identity when the referee\ncautions or sends off the wrong player of the offending team.\nAn assistant video assistant referee (AVAR) is a match official who helps the \nVAR primarily by:\n\u2022\u2002watching the television footage while the VAR is busy with a \u2018check\u2019 or \na \u2018review\u2019\n\u2022\u2002keeping a record of VAR-related incidents and any communication or \ntechnology problems\n\u2022\u2002assisting the VAR\u2019s communication with the referee, especially \ncommunicating with the referee when the VAR is undertaking a \u2018check\u2019/\n\u2018review\u2019, e.g. to tell the referee to \u2018stop play\u2019 or \u2018delay the restart\u2019 etc.\n\u2022\u2002recording the time \u2018lost\u2019 when play is delayed for a \u2018check\u2019 or a \u2018review\u2019\n\u2022\u2002communicating information about a VAR-related decision to relevant parties\nLaws of the Game 2025/26 | Law 6 | The Other Match Officials\n\n82\nFree kick for attacking team\nSubstitution\nFree kick for defending team FREE KICK \nCORNE\n1 \n2 2\n1\n6. Assistant referee signals\nRefer to graphics for approved \nassistant referee signals.\n\n83\nCorner kick Goal kick\nThrow-in for attacking team Throw-in for defending team\nLaws of the Game 2025/26 | Law 6 | The Other Match Officials\n\n84\nK GOAL KICK\nOFFSIDE\nPENALTY KICK\nOffside in the\nmiddle of the field\nOffside\nOffside on the\nnear side of the field\nOffside on the\nfar side of the field\n2b 2c\n1 2a\n\n85\nGoal \n(unless the ball has very clearly \npassed over the goal line)\n7. Additional assistant referee signals\n85\n\nLaw\n7\n\nLaws of the Game 2025/26 | Law 7 | The Duration of the Match 87\n1. Periods of play\nA match lasts for two equal halves of 45 minutes, which may only be reduced \nif agreed between the referee and the two teams before the start of the match \nand if in accordance with competition rules.\n2. Half-time interval\nPlayers are entitled to an interval at half-time, not exceeding 15 minutes; \na short drinks break (which should not exceed one minute) is permitted at the \ninterval of half-time in extra time. Competition rules must state the duration of \nthe half-time interval and it may be altered only with the referee\u2019s permission.\n3. Allowance for time lost\nAllowance is made by the referee in each half for all playing time lost in that \nhalf through:\n\u2022\u2002substitutions\n\u2022\u2002assessment and/or removal of injured players\n\u2022\u2002wasting time\n\u2022\u2002disciplinary sanctions\n\u2022\u2002medical stoppages permitted by competition rules, e.g. \u2018drinks\u2019 breaks \n(which should not exceed one minute) and \u2018cooling\u2019 breaks (ninety seconds \nto three minutes)\n\u2022\u2002delays relating to VAR \u2018checks\u2019 and \u2018reviews\u2019\n\u2022\u2002goal celebrations \n\u2022\u2002any other cause, including any significant delay to a restart \n(e.g. due to interference by an outside agent)\nThe Duration of \nthe Match\n\n88\nThe fourth official indicates the minimum additional time decided by the \nreferee at the end of the final minute of each half. The additional time may be \nincreased by the referee but not reduced.\nThe referee must not compensate for a timekeeping error during the first half \nby changing the length of the second half.\n4. Penalty kick\nIf a penalty kick has to be taken or retaken, the half is extended until the \npenalty kick is completed.\n5. Abandoned match\nAn abandoned match is replayed unless the competition rules or organisers \ndetermine otherwise.\n\n89\n\nLaw\n8\n\nLaws of the Game 2025/26 | Law 8 | The Start and Restart of Play 91\nA kick-off starts both halves of a match, both halves of extra time and restarts \nplay after a goal has been scored. Free kicks (direct or indirect), penalty kicks,\nthrow-ins, goal kicks and corner kicks are other restarts (see Laws 13\u201317).\nA dropped ball is the restart when the referee stops play and the Law does not \nrequire one of the above restarts.\nIf an offence occurs when the ball is not in play, this does not change how\nplay is restarted.\n1. Kick-off\nProcedure\n\u2022\u2002the referee tosses a coin and the team that wins the toss decides which goal \nto attack in the first half or to take the kick-off\n\u2022\u2002depending on the above, their opponents take the kick-off or decide which \ngoal to attack in the first half\n\u2022\u2002the team that decided which goal to attack in the first half takes the kick-off \nto start the second half\n\u2022\u2002for the second half, the teams change ends and attack the opposite goals\n\u2022\u2002after a team scores a goal, the kick-off is taken by their opponents\nFor every kick-off:\n\u2022\u2002all players, except the player taking the kick-off, must be in their own half \nof the field of play\n\u2022\u2002the opponents of the team taking the kick-off must be at least 9.15 m \n(10 yds) from the ball until it is in play\n\u2022\u2002the ball must be stationary on the centre mark\n\u2022\u2002the referee gives a signal\n\u2022\u2002the ball is in play when it is kicked and clearly moves\nThe Start and \nRestart of Play\n\n92\n\u2022\u2002a goal may be scored directly against the opponents from the kick-off; if the \nball directly enters the kicker\u2019s goal, a corner kick is awarded to the opponents\nOffences and sanctions\nIf the player taking the kick-off touches the ball again before it has touched \nanother player, an indirect free kick, or for a handball offence, a direct free kick, \nis awarded.\nIn the event of any other kick-off procedure offence, the kick-off is retaken.\n2. Dropped ball\nProcedure\n\u2022\u2002If, when play was stopped:\n\u2022 the ball was inside the penalty area, the referee drops it for the defending \nteam goalkeeper in their penalty area\n\u2022 the ball was outside the penalty area, the referee drops it for one player of \nthe team that has or would have gained possession if this can be \ndetermined by the referee; otherwise, it is dropped for one player of the \nteam that last touched it. The ball is dropped at its position when play was \nstopped\n\u2022\u2002All other players (of both teams) must remain at least 4 m (4.5 yds) from the \nball until it is in play\nThe ball is in play when it touches the ground.\nOffences and sanctions\nThe ball is dropped again if it:\n\u2022\u2002touches a player before it touches the ground\n\u2022\u2002leaves the field of play after it touches the ground, without touching a player\nIf a dropped ball enters the goal without touching at least two players, play is \nrestarted with: \n\u2022\u2002a goal kick if it enters the opponents\u2019 goal\n\u2022\u2002a corner kick if it enters the team\u2019s goal\n\n93\n\nLaw\n9\n\nLaws of the Game 2025/26 | Law 9 | The Ball in and out of Play 95\n1. Ball out of play\nThe ball is out of play when:\n\u2022\u2002it has wholly passed over the goal line or touchline on the ground or \nin the air\n\u2022\u2002play has been stopped by the referee\n\u2022\u2002it touches a match official, remains on the field of play and:\n\u2022 a team starts a promising attack or \n\u2022 the ball goes directly into the goal or\n\u2022 the team in possession of the ball changes \nIn all these cases, play is restarted with a dropped ball.\n2. Ball in play\nThe ball is in play at all other times when it touches a match official and when \nit rebounds off a goalpost, crossbar or corner flagpost and remains on the field \nof play.\nIf, without intending to interfere with play unfairly, a team official, substitute, \nsubstituted or sent-off player or player who is temporarily off the field of play \n(injury, adjusting equipment etc.) touches the ball while it is still in play but \nwhen it is clearly leaving the field of play, this is penalised with an indirect free \nkick; there is no sanction.\nThe Ball in and\nout of Play\n\nLaw\n10\n\nLaws of the Game 2025/26 | Law 10 | Determining the Outcome of a Match 97\nDetermining the \nOutcome of a Match\n1. Goal scored\nA goal is scored when the whole of the ball passes over the goal line, between \nthe goalposts and under the crossbar, provided that no offence has been \ncommitted by the team scoring the goal.\nIf the goalkeeper throws the ball directly into the opponents\u2019 goal, a goal kick is \nawarded.\nIf a referee signals a goal before the ball has passed wholly over the goal line, \nplay is restarted with a dropped ball.\n2. Winning team\nThe team scoring the greater number of goals is the winner. If both teams score \nno goals or an equal number of goals, the match is drawn.\nWhen competition rules require a winning team after a drawn match or \nhome-and-away tie, the only permitted procedures to determine the winning \nteam are:\n\u2022\u2002away goals rule\n\u2022\u2002two equal periods of extra time not exceeding 15 minutes each\n\u2022\u2002penalties (penalty shoot-out)\nA combination of the above procedures may be used.\n3. Penalties (penalty shoot-out)\nPenalties (penalty shoot-out) are taken after the match has ended and unless \notherwise stated, the relevant Laws of the Game apply. A player who has been \nsent off during the match is not permitted to take part; warnings and cautions \nissued to players and team officials during the match are not carried forward \ninto penalties (penalty shoot-out).\n\n98\nNo goal\nGoal\ngoal \nline\nNo goal Goal\ngoal \nline\n98\n\n99\nProcedure\nBefore penalties (penalty shoot-out) start\n\u2022\u2002Unless there are other considerations (e.g. ground conditions, safety etc.),\nthe referee tosses a coin to decide the goal at which the kicks will be taken, \nwhich may only be changed for safety reasons or if the goal or playing \nsurface becomes unusable\n\u2022\u2002The referee tosses a coin again, and the team that wins the toss decides \nwhether to take the first or second kick\n\u2022\u2002With the exception of a substitute for a goalkeeper who is unable to continue, \nonly players who are on the field of play or are temporarily off the field of \nplay (injury, adjusting equipment etc.) at the end of the match are eligible to \ntake kicks\n\u2022\u2002Each team is responsible for selecting from the eligible players the order in \nwhich they will take the kicks. The referee is not informed of the order\n\u2022\u2002If at the end of the match and before or during the kicks one team has a \ngreater number of players than its opponents, it must reduce its numbers to \nthe same number as its opponents and the referee must be informed of the \nname and number of each player excluded. Any excluded player is not eligible \nto take part in the kicks (except as outlined below)\n\u2022\u2002A goalkeeper who is unable to continue before or during the kicks may be \nreplaced by a player excluded to equalise the number of players or, if their \nteam has not used its maximum permitted number of substitutes, a named \nsubstitute, but the replaced goalkeeper takes no further part and may not \ntake a kick\n\u2022\u2002If the goalkeeper has already taken a kick, the replacement may not take a \nkick until the next round of kicks\nDuring penalties (penalty shoot-out)\n\u2022\u2002Only eligible players and match officials are permitted to remain on the field \nof play\n\u2022\u2002All eligible players, except the player taking the kick and the two \ngoalkeepers, must remain within the centre circle\n\u2022\u2002The goalkeeper of the kicker must remain on the field of play, outside the \npenalty area, on the goal line where it meets the penalty area boundary line\nLaws of the Game 2025/26 | Law 10 | Determining the Outcome of a Match\n\n100\n\u2022\u2002An eligible player may change places with the goalkeeper\n\u2022\u2002The kick is completed when the ball stops moving, goes out of play or the\nreferee stops play for any offence; the kicker may not play the ball a second time \n\u2022\u2002The referee keeps a record of the kicks\n\u2022\u2002If the goalkeeper commits an offence and, as a result, the kick is retaken, \nthe goalkeeper is warned for the first offence and cautioned for any \nsubsequent offence(s)\n\u2022\u2002If the kicker is penalised for an offence committed after the referee has \nsignalled for the kick to be taken, that kick is recorded as missed and the \nkicker is cautioned\n\u2022\u2002If both the goalkeeper and the kicker commit an offence at the same time, \nthe kick is recorded as missed and the kicker is cautioned\nSubject to the conditions explained below, both teams take five kicks\n\u2022\u2002The kicks are taken alternately by the teams\n\u2022\u2002Each kick is taken by a different player, and all eligible players must take a \nkick before any player can take a second kick\n\u2022\u2002If, before both teams have taken five kicks, one has scored more goals than the \nother could score, even if it were to complete its five kicks, no more kicks are taken\n\u2022\u2002If, after both teams have taken five kicks, the scores are level, kicks continue \nuntil one team has scored a goal more than the other from the same number \nof kicks\n\u2022\u2002The above principle continues for any subsequent sequence of kicks but a\nteam may change the order of kickers\n\u2022\u2002Penalties (penalty shoot-out) must not be delayed for a player who leaves \nthe field of play. The player\u2019s kick will be forfeited (not scored) if the player \ndoes not return in time to take a kick\nSubstitutions and sendings-off during penalties (penalty shoot-out)\n\u2022\u2002A player, substitute, substituted player or team official may be cautioned or sent off \n\u2022\u2002A goalkeeper who is sent off must be replaced by an eligible player\n\u2022\u2002A player other than the goalkeeper who is unable to continue may not \nbe replaced\n\u2022\u2002The referee must not abandon the match if a team is reduced to fewer than \nseven players\n\n101\n\nLaw\n11\n\nLaws of the Game 2025/26 | Law 11 | Offside 103\n1. Offside position\nIt is not an offence to be in an offside position.\nA player is in an offside position if:\n\u2022\u2002any part of the head, body or feet is in the opponents\u2019 half (excluding the\nhalfway line) and\n\u2022\u2002any part of the head, body or feet is nearer to the opponents\u2019 goal line than \nboth the ball and the second-last opponent\nThe hands and arms of all players, including the goalkeepers, are not \nconsidered. For the purposes of determining offside, the upper boundary of the \narm is in line with the bottom of the armpit. \nA player is not in an offside position if level with the:\n\u2022\u2002second-last opponent or\n\u2022\u2002last two opponents\n2. Offside offence\nA player in an offside position at the moment the ball is played or touched*\nby a team-mate is only penalised on becoming involved in active play by:\n\u2022\u2002interfering with play by playing or touching a ball passed or touched by\na team-mate or\n\u2022\u2002interfering with an opponent by:\n\u2022 preventing an opponent from playing or being able to play the ball by \nclearly obstructing the opponent\u2019s line of vision or \n\u2022 challenging an opponent for the ball or\n*The first point of contact of the \u2018play\u2019 or \u2018touch\u2019 of the ball should be used; \nhowever, when the ball is thrown by the goalkeeper, the last point of contact \nshould be used.\nOffside\n\n104\n\u2022 clearly attempting to play a ball which is close when this action impacts \non an opponent or \n\u2022 making an obvious action which clearly impacts on the ability of an \nopponent to play the ball \nor\n\u2022\u2002gaining an advantage by playing the ball or interfering with an opponent\nwhen it has:\n\u2022 rebounded or been deflected off the goalpost, crossbar, match official or \nan opponent\n\u2022 been deliberately saved by any opponent\nA player in an offside position receiving the ball from an opponent who \ndeliberately played* the ball, including by deliberate handball, is not \nconsidered to have gained an advantage, unless it was a deliberate save by any \nopponent.\n*\u2018Deliberate play\u2019 (excluding deliberate handball) is when a player has control \nof the ball with the possibility of:\n\u2022\u2002passing the ball to a team-mate;\n\u2022\u2002gaining possession of the ball; or\n\u2022\u2002clearing the ball (e.g. by kicking or heading it)\nIf the pass, attempt to gain possession or clearance by the player in control of \nthe ball is inaccurate or unsuccessful, this does not negate the fact that the \nplayer \u2018deliberately played\u2019 the ball.\nThe following criteria should be used, as appropriate, as indicators that a \nplayer was in control of the ball and, as a result, can be considered to have \n\u2018deliberately played\u2019 the ball:\n\u2022\u2002The ball travelled from distance and the player had a clear view of it\n\u2022\u2002The ball was not moving quickly\n\u2022\u2002The direction of the ball was not unexpected\n\u2022\u2002The player had time to coordinate their body movement, i.e. it was not a case \n\n105\nof instinctive stretching or jumping, or a movement that achieved limited \ncontact/control\n\u2022\u2002A ball moving on the ground is easier to play than a ball in the air\nA \u2018save\u2019 is when a player stops, or attempts to stop, a ball which is going into or \nvery close to the goal with any part of the body except the hands/arms (unless \nthe goalkeeper within the penalty area).\nIn situations where:\n\u2022\u2002a player moving from, or standing in, an offside position is in the way of an \nopponent and interferes with the movement of the opponent towards the ball, \nthis is an offside offence if it impacts on the ability of the opponent to play or \nchallenge for the ball; if the player moves into the way of an opponent and \nimpedes the opponent\u2019s progress (e.g. blocks the opponent), the offence \nshould be penalised under Law 12\n\u2022\u2002a player in an offside position is moving towards the ball with the intention of \nplaying the ball and is fouled before playing or attempting to play the ball, \nor challenging an opponent for the ball, the foul is penalised as it has occurred \nbefore the offside offence\n\u2022\u2002an offence is committed against a player in an offside position who is already \nplaying or attempting to play the ball, or challenging an opponent for the ball, \nthe offside offence is penalised as it has occurred before the foul challenge\n3. No offence\nThere is no offside offence if a player receives the ball directly from:\n\u2022\u2002a goal kick\n\u2022\u2002a throw-in\n\u2022\u2002a corner kick\n4. Offences and sanctions\nIf an offside offence occurs, the referee awards an indirect free kick where the\noffence occurred, including if it is in the player\u2019s own half of the field of play.\nA defending player who leaves the field of play without the referee\u2019s \npermission will be considered to be on the goal line or touchline for the \nLaws of the Game 2025/26 | Law 11 | Offside\n\n106\npurposes of offside until the next stoppage in play or until the defending team\nhas played the ball towards the halfway line and it is outside its penalty area. If \nthe player left the field of play deliberately, the player must be cautioned when \nthe ball is next out of play.\nAn attacking player may step or stay off the field of play not to be involved in \nactive play. If the player re-enters from the goal line and becomes involved in \nplay before the next stoppage in play or the defending team has played the\nball towards the halfway line and it is outside its penalty area, the player\nwill be considered to be positioned on the goal line for the purposes of offside.\nA player who deliberately leaves the field of play and re-enters without the \nreferee\u2019s permission and is not penalised for offside and gains an advantage \nmust be cautioned.\nIf an attacking player remains stationary between the goalposts and inside \nthe goal as the ball enters the goal, a goal must be awarded unless the player\ncommits an offside offence or a Law 12 offence, in which case play is restarted \nwith an indirect or direct free kick.\n\n107\n\nLaw\n12\n\nLaws of the Game 2025/26 | Law 12 | Fouls and Misconduct 109\nDirect and indirect free kicks and penalty kicks can only be awarded for\noffences committed when the ball is in play.\n1. Direct free kick\nA direct free kick is awarded if a player commits any of the following \noffences against an opponent in a manner considered by the referee to be \ncareless, reckless or using excessive force:\n\u2022\u2002charges\n\u2022\u2002jumps at\n\u2022\u2002kicks or attempts to kick\n\u2022\u2002pushes\n\u2022\u2002strikes or attempts to strike (including head-butt)\n\u2022\u2002tackles or challenges\n\u2022\u2002trips or attempts to trip\nIf an offence involves contact, it is penalised by a direct free kick.\n\u2022\u2002Careless is when a player shows a lack of attention or consideration when \nmaking a challenge or acts without precaution. No disciplinary sanction \nis needed\n\u2022\u2002Reckless is when a player acts with disregard to the danger to, \nor consequences for, an opponent and must be cautioned\n\u2022\u2002Using excessive force is when a player exceeds the necessary use of force \nand/or endangers the safety of an opponent and must be sent off\nA direct free kick is awarded if a player commits any of the following \noffences:\n\u2022\u2002a handball offence (except for the goalkeeper within their penalty area)\nFouls and Misconduct\n\n110\n\u2022\u2002holds an opponent\n\u2022\u2002impedes an opponent with contact\n\u2022\u2002bites or spits at someone on the team lists or a match official\n\u2022\u2002throws an object at the ball, an opponent or a match official, or makes \ncontact with the ball with a held object\nSee also offences in Law 3.\nHandling the ball\nFor the purposes of determining handball offences, the upper boundary of \nthe arm is in line with the bottom of the armpit. Not every touch of a \nplayer\u2019s hand/arm with the ball is an offence.\nIt is an offence if a player: \n\u2022\u2002deliberately touches the ball with their hand/arm, for example moving the \nhand/arm towards the ball\n\u2022\u2002touches the ball with their hand/arm when it has made their body \nunnaturally bigger. A player is considered to have made their body \nunnaturally bigger when the position of their hand/arm is not a consequence \nof, or justifiable by, the player\u2019s body movement for that specific situation. By \nhaving their hand/arm in such a position, the player takes a risk of their \nhand/arm being hit by the ball and being penalised\n\u2022\u2002scores in the opponents\u2019 goal: \n\u2022 directly from their hand/arm, even if accidental, including by the \ngoalkeeper\n\u2022 immediately after the ball has touched their hand/arm, even if accidental\nThe goalkeeper has the same restrictions on handling the ball as any other \nplayer outside the penalty area. If the goalkeeper handles the ball inside their \npenalty area when not permitted to do so, an indirect free kick is awarded but \nthere is no disciplinary sanction. However, if the offence is playing the ball a \nsecond time (with or without the hand/arm) after a restart before it touches \nanother player, the goalkeeper must be sanctioned if the offence stops a \npromising attack or denies an opponent or the opposing team a goal or an \nobvious goal-scoring opportunity.\n\nLaws of the Game 2025/26 | Law 12 | Fouls and Misconduct\n11\nNo handball\nHandball\n11\nNo handball\nHandball\nHandball\n111\n\n112\n2. Indirect free kick\nAn indirect free kick is awarded if a player:\n\u2022\u2002plays in a dangerous manner\n\u2022\u2002impedes the progress of an opponent without any contact being made\n\u2022\u2002is guilty of dissent, using offensive, insulting or abusive language and/or \naction(s) or other verbal offences\n\u2022\u2002prevents the goalkeeper from releasing the ball from the hands or kicks \nor attempts to kick the ball when the goalkeeper is in the process of \nreleasing it \n\u2022\u2002initiates a deliberate trick for the ball to be passed (including from a free \nkick or goal kick) to the goalkeeper with the head, chest, knee etc. to \ncircumvent the Law, whether or not the goalkeeper touches the ball with \nthe hands; the goalkeeper is penalised if responsible for initiating the \ndeliberate trick\n\u2022\u2002commits any other offence, not mentioned in the Laws, for which play is \nstopped to caution or send off a player\nAn indirect free kick is awarded if a goalkeeper, inside their penalty area, \ncommits any of the following offences:\n\u2022\u2002touches the ball with the hand/arm after releasing it and before it has touched \nanother player\n\u2022\u2002touches the ball with the hand/arm, unless the goalkeeper has clearly kicked \nor attempted to kick the ball to release it into play, after:\n\u2022 it has been deliberately kicked to the goalkeeper by a team-mate\n\u2022 receiving it directly from a throw-in taken by a team-mate \nPlaying in a dangerous manner\nPlaying in a dangerous manner is any action that, while trying to play the \nball, threatens injury to someone (including the player themself) and includes \npreventing a nearby opponent from playing the ball for fear of injury.\nA scissors or bicycle kick is permissible provided that it is not dangerous to \nan opponent.\n\n113\nImpeding the progress of an opponent without contact\nImpeding the progress of an opponent means moving into the opponent\u2019s path \nto obstruct, block, slow down or force a change of direction when the ball is not \nwithin playing distance of either player.\nAll players have a right to their position on the field of play; being in the way \nof an opponent is not the same as moving into the way of an opponent.\nA player may shield the ball by taking a position between an opponent and the \nball if the ball is within playing distance and the opponent is not held off with \nthe arms or body. If the ball is within playing distance, the player may be fairly \ncharged by an opponent.\n3. Corner kick\nA corner kick is awarded if a goalkeeper, inside their penalty area, controls the \nball with their hand(s)/arm(s) for more than eight seconds before releasing it. \nA goalkeeper is considered to be in control of the ball with their hand(s)/\narm(s) when:\n\u2022\u2002the ball is between their hands/arms or between their hand(s)/arm(s) and \nany surface (e.g. ground, own body)\n\u2022\u2002holding the ball in their outstretched open hand(s)\n\u2022\u2002bouncing it on the ground or throwing it in the air\nThe referee will decide when the goalkeeper has control of the ball and the \neight seconds begin and will visually count down the last five seconds with a \nraised hand.\nA goalkeeper cannot be challenged by an opponent when in control of the ball \nwith their hand(s)/arm(s).\n4. Disciplinary action\nThe referee has the authority to take disciplinary action from entering the field \nof play for the pre-match inspection until leaving the field of play after the \nmatch ends (including penalties (penalty shoot-out)).\nLaws of the Game 2025/26 | Law 12 | Fouls and Misconduct\n\n114\nIf, before entering the field of play at the start of the match, a player or team \nofficial commits a sending-off offence, the referee has the authority to prevent \nthe player or team official taking part in the match (see Law 3.6); the referee \nwill report any other misconduct.\nA player or team official who commits a cautionable or sending-off offence, \neither on or off the field of play, is disciplined according to the offence.\nThe yellow card communicates a caution and the red card communicates a \nsending-off.\nOnly a player, substitute, substituted player or team official may be shown the \nred or yellow card.\nPlayers, substitutes and substituted players \nDelaying the restart of play to show a card \nOnce the referee has decided to caution or send off a player, play must not be \nrestarted until the sanction has been administered, unless the non-offending \nteam takes a quick free kick, has a clear goal-scoring opportunity and the \nreferee has not started the disciplinary sanction procedure. The sanction is \nadministered at the next stoppage; if the offence was denying the opposing \nteam an obvious goal-scoring opportunity, the player is cautioned; if the offence \ninterfered with or stopped a promising attack, the player is not cautioned.\nAdvantage\nIf the referee plays the advantage for an offence for which a caution/\nsending-off would have been issued had play been stopped, this caution/\nsending-off must be issued when the ball is next out of play. However, if the \noffence was denying the opposing team an obvious goal-scoring opportunity, \nthe player is cautioned for unsporting behaviour; if the offence was interfering \nwith or stopping a promising attack, the player is not cautioned.\nAdvantage should not be applied in situations involving serious foul play, \nviolent conduct or a second cautionable offence unless there is a clear\nopportunity to score a goal. The referee must send off the player when the ball\nis next out of play, but if the player plays the ball or challenges/interferes with\nan opponent, the referee will stop play, send off the player and restart with an\nindirect free kick, unless the player committed a more serious offence.\n\nLaws of the Game 2025/26 | Law 12 | Fouls and Misconduct 115\nIf a defender starts holding an attacker outside the penalty area and continues \nholding inside the penalty area, the referee must award a penalty kick.\nCautionable offences\nA player is cautioned if guilty of:\n\u2022\u2002delaying the restart of play\n\u2022\u2002dissent by word or action\n\u2022\u2002entering, re-entering or deliberately leaving the field of play without the \nreferee\u2019s permission\n\u2022\u2002failing to respect the required distance when play is restarted with a \ndropped ball, corner kick, free kick or throw-in\n\u2022\u2002persistent offences (no specific number or pattern of offences constitutes \n\u2018persistent\u2019)\n\u2022\u2002unsporting behaviour\n\u2022\u2002entering the referee review area (RRA) \n\u2022\u2002excessively using the \u2018review\u2019 (TV screen) signal\nA substitute or substituted player is cautioned if guilty of:\n\u2022\u2002delaying the restart of play\n\u2022\u2002dissent by word or action\n\u2022\u2002entering or re-entering the field of play without the referee\u2019s permission\n\u2022\u2002unsporting behaviour\n\u2022\u2002entering the referee review area (RRA) \n\u2022\u2002excessively using the \u2018review\u2019 (TV screen) signal\nWhere two separate cautionable offences are committed (even in close \nproximity), they should result in two cautions, for example if a player enters \nthe field of play without the required permission and commits a reckless tackle \nor stops a promising attack with a foul/handball, etc.\nCautions for unsporting behaviour\nThere are different circumstances when a player must be cautioned for \nunsporting behaviour, including if a player:\n\u2022\u2002attempts to deceive the referee, e.g. by feigning injury or pretending to have \nbeen fouled (simulation)\n\n116\n\u2022\u2002changes places with the goalkeeper during play or without the referee\u2019s \npermission (see Law 3)\n\u2022\u2002commits in a reckless manner a direct free kick offence\n\u2022\u2002handles the ball to interfere with or stop a promising attack, except where \nthe referee awards a penalty kick for a non-deliberate handball offence\n\u2022\u2002denies the opposing team a goal or an obvious goal-scoring opportunity and \nthe referee awards a penalty kick for a non-deliberate handball offence\n\u2022\u2002commits any other offence which interferes with or stops a promising attack, \nexcept where the referee awards a penalty kick for an offence which was an \nattempt to play the ball or a challenge for the ball \n\u2022\u2002denies an opponent an obvious goal-scoring opportunity by committing an \noffence which was an attempt to play the ball or a challenge for the ball and \nthe referee awards a penalty kick\n\u2022\u2002handles the ball in an attempt to score a goal (whether or not the attempt is \nsuccessful) or in an unsuccessful attempt to prevent a goal\n\u2022\u2002makes unauthorised marks on the field of play\n\u2022\u2002plays the ball when leaving the field of play after being given permission \nto leave \n\u2022\u2002shows a lack of respect for the game\n\u2022\u2002initiates a deliberate trick for the ball to be passed (including from a free \nkick or goal kick) to the goalkeeper with the head, chest, knee etc. to \ncircumvent the Law, whether or not the goalkeeper touches the ball with the \nhands; the goalkeeper is cautioned if responsible for initiating the deliberate \ntrick\n\u2022\u2002verbally distracts an opponent during play or at a restart\nCelebration of a goal\nPlayers can celebrate when a goal is scored, but the celebration must not be \nexcessive; choreographed celebrations are not encouraged and must not cause \nexcessive time-wasting.\nLeaving the field of play to celebrate a goal is not a cautionable offence but \nplayers should return as soon as possible.\n\nLaws of the Game 2025/26 | Law 12 | Fouls and Misconduct 117\nA player must be cautioned, even if the goal is disallowed, for:\n\u2022\u2002climbing onto a perimeter fence and/or approaching the spectators in \na manner which causes safety and/or security issues \n\u2022\u2002acting in a provocative, derisory or inflammatory way\n\u2022\u2002covering the head or face with a mask or other similar item\n\u2022\u2002removing the shirt or covering the head with the shirt\nDelaying the restart of play \nReferees must caution players who delay the restart of play by:\n\u2022\u2002appearing to take a throw-in but suddenly leaving it to a team-mate to take\n\u2022\u2002delaying leaving the field of play when being substituted\n\u2022\u2002excessively delaying a restart \n\u2022\u2002kicking or carrying the ball away, or provoking a confrontation by \ndeliberately touching the ball after the referee has stopped play\n\u2022\u2002taking a free kick from the wrong position to force a retake\nSending-off offences\nA player, substitute or substituted player who commits any of the following \noffences is sent off:\n\u2022\u2002denying the opposing team a goal or an obvious goal-scoring opportunity by \ncommitting a deliberate handball offence (except a goalkeeper within their \npenalty area)\n\u2022\u2002denying the opposing team a goal or an obvious goal-scoring opportunity by \ncommitting a non-deliberate handball offence outside their own penalty area\n\u2022\u2002denying a goal or an obvious goal-scoring opportunity to an opponent whose \noverall movement is towards the offender\u2019s goal by an offence punishable by \na free kick (unless as outlined below)\n\u2022\u2002serious foul play\n\u2022\u2002biting or spitting at someone\n\u2022\u2002violent conduct\n\u2022\u2002using offensive, insulting or abusive language and/or action(s)\n\u2022\u2002receiving a second caution in the same match\n\u2022\u2002entering the video operation room (VOR)\n\n118\nA player, substitute or substituted player who has been sent off must leave the \nvicinity of the field of play and the technical area.\nDenying a goal or an obvious goal-scoring opportunity (DOGSO)\nWhere a player commits an offence against an opponent within their own \npenalty area which denies an opponent an obvious goal-scoring opportunity \nand the referee awards a penalty kick, the offender is cautioned if the offence \nwas an attempt to play the ball or a challenge for the ball; in all other \ncircumstances (e.g. holding, pulling, pushing, no possibility to play the ball etc.), \nthe offending player must be sent off.\nWhere a player denies the opposing team a goal or an obvious goal-scoring \nopportunity by committing a deliberate handball offence, the player is sent off \nwherever the offence occurs (except a goalkeeper within their own penalty area).\nWhere a player denies the opposing team a goal or an obvious goal-scoring \nopportunity by committing a non-deliberate handball offence and the referee \nawards a penalty kick, the offender is cautioned.\nA player, sent-off player, substitute or substituted player who enters the field of \nplay without the required referee\u2019s permission and interferes with play or an \nopponent and denies the opposing team a goal or an obvious goal-scoring \nopportunity is guilty of a sending-off offence.\nThe following must be considered:\n\u2022\u2002distance between the offence and the goal\n\u2022\u2002general direction of the play\n\u2022\u2002likelihood of keeping or gaining control of the ball\n\u2022\u2002location and number of defenders\nSerious foul play\nA tackle or challenge that endangers the safety of an opponent or uses \nexcessive force or brutality must be sanctioned as serious foul play.\nAny player who lunges at an opponent in challenging for the ball from the \nfront, from the side or from behind using one or both legs, with excessive force \nor endangers the safety of an opponent is guilty of serious foul play.\n\nLaws of the Game 2025/26 | Law 12 | Fouls and Misconduct 119\nViolent conduct\nViolent conduct is when a player uses or attempts to use excessive force or \nbrutality against an opponent when not challenging for the ball, or against a \nteam-mate, team official, match official, spectator or any other person, \nregardless of whether contact is made.\nIn addition, a player who, when not challenging for the ball, deliberately \nstrikes an opponent or any other person on the head or face with the hand or \narm, is guilty of violent conduct unless the force used was negligible.\nTeam officials\nWhere an offence is committed by someone from the technical area (substitute, \nsubstituted player, sent-off player or team official) and the offender cannot be \nidentified, the senior team coach present in the technical area will receive the \nsanction.\nWarning\nThe following offences should usually result in a warning; repeated or blatant \noffences should result in a caution or sending-off:\n\u2022\u2002entering the field of play in a respectful/non-confrontational manner \n\u2022\u2002failing to cooperate with a match official e.g. ignoring an instruction/request \nfrom an assistant referee or the fourth official \n\u2022\u2002minor/low-level disagreement (by word or action) with a decision\n\u2022\u2002occasionally leaving the confines of the technical area without committing \nanother offence\nCaution \nCaution offences include (but are not limited to):\n\u2022\u2002clearly/persistently not respecting the confines of their team\u2019s technical area\n\u2022\u2002delaying the restart of play by their team\n\u2022\u2002deliberately entering the technical area of the opposing team \n(non-confrontational)\n\u2022\u2002dissent by word or action including:\n\u2022 throwing/kicking drinks bottles or other objects\n\u2022 action(s) which show(s) a clear lack of respect for the match official(s) \ne.g. sarcastic clapping\n\n120\n\u2022\u2002entering the referee review area (RRA)\n\u2022\u2002excessively/persistently gesturing for a red or yellow card\n\u2022\u2002excessively showing the \u2018TV signal\u2019 for a VAR \u2018review\u2019 \n\u2022\u2002acting in a provocative or inflammatory manner\n\u2022\u2002persistent unacceptable behaviour (including repeated warning offences)\n\u2022\u2002showing a lack of respect for the game\nSending-off\nSending-off offences include (but are not limited to):\n\u2022\u2002delaying the restart of play by the opposing team e.g. holding onto the ball, \nkicking the ball away, obstructing the movement of a player\n\u2022\u2002deliberately leaving the technical area to:\n\u2022 show dissent towards, or remonstrate with, a match official\n\u2022 act in a provocative or inflammatory manner\n\u2022\u2002entering the opposing technical area in an aggressive or confrontational manner\n\u2022\u2002deliberately throwing/kicking an object onto the field of play\n\u2022\u2002entering the field of play to:\n\u2022 confront a match official (including at half-time and full-time)\n\u2022 interfere with play, an opposing player or a match official\n\u2022\u2002entering the video operation room (VOR)\n\u2022\u2002physical or aggressive behaviour (including spitting or biting) towards an \nopposing player, substitute, team official, match official, spectator or any \nother person (e.g. ball boy/girl, security or competition official etc.)\n\u2022\u2002receiving a second caution in the same match\n\u2022\u2002using offensive, insulting or abusive language and/or action(s)\n\u2022\u2002using unauthorised electronic or communication equipment and/or \nbehaving in an inappropriate manner as a result of using electronic or \ncommunication equipment\n\u2022\u2002violent conduct\n\nLaws of the Game 2025/26 | Law 12 | Fouls and Misconduct 121\nOffences where an object (or the ball) is thrown\nIn all cases, the referee takes the appropriate disciplinary action:\n\u2022\u2002reckless \u2013 caution the offender for unsporting behaviour\n\u2022\u2002using excessive force \u2013 send off the offender for violent conduct\n5. Restart of play after fouls and misconduct\nIf the ball is out of play, play is restarted according to the previous decision.\nIf the ball is in play and a player commits a physical offence inside the field of \nplay against:\n\u2022\u2002an opponent \u2013 an indirect or direct free kick or penalty kick \n\u2022\u2002a team-mate, substitute, substituted or sent-off player, team official or a \nmatch official \u2013 a direct free kick or penalty kick\nAll verbal offences are penalised with an indirect free kick.\nIf the referee stops play for an offence committed by a player, inside or outside \nthe field of play, against an outside agent, play is restarted with a dropped ball, \nunless an indirect free kick is awarded for leaving the field of play without the \nreferee\u2019s permission; the indirect free kick is taken from the point on the \nboundary line where the player left the field of play.\nIf, when the ball is in play:\n\u2022\u2002a player commits an offence against a match official or an opposing player, \nsubstitute, substituted or sent-off player, or team official outside the field of \nplay or\n\u2022\u2002a substitute, substituted or sent-off player, or team official commits an \noffence against, or interferes with, an opposing player or a match official \noutside the field of play,\nplay is restarted with a free kick on the boundary line nearest to where the \noffence/interference occurred; for direct free kick offences, a penalty kick is \nawarded if this is within the offender\u2019s penalty area.\n\n122\nIf an offence is committed outside the field of play by a player against a player, \nsubstitute, substituted player or team official of their own team, play is \nrestarted with an indirect free kick on the boundary line closest to where the \noffence occurred. \nIf a player makes contact with the ball with an object (boot, shinguard etc.) \nheld in the hand, play is restarted with a direct free kick (or penalty kick).\nIf a player who is on or off the field of play throws or kicks an object (other \nthan the match ball) at an opposing player, or throws or kicks an object \n(including a ball) at an opposing substitute, substituted or sent-off player, team \nofficial, or a match official or the match ball, play is restarted with a direct free \nkick from the position where the object struck or would have struck the person \nor the ball. If this position is off the field of play, the free kick is taken on the \nnearest point on the boundary line; a penalty kick is awarded if this is within \nthe offender\u2019s penalty area.\nIf a substitute, substituted or sent-off player, player temporarily off the field of \nplay or team official throws or kicks an object onto the field of play and it \ninterferes with play, an opponent or match official, play is restarted with a \ndirect free kick (or penalty kick) where the object interfered with play or \nstruck or would have struck the opponent, match official or the ball.\n\n123\n\nLaw\n13\n\nLaws of the Game 2025/26 | Law 13 | Free Kicks 125\n1. Types of free kick\nDirect and indirect free kicks are awarded to the opposing team of a player, \nsubstitute, substituted or sent-off player, or team official guilty of an offence.\nIndirect free kick signal\nThe referee indicates an indirect free kick by raising the arm above the head; \nthis signal is maintained until the kick has been taken and the ball touches \nanother player, goes out of play or it is clear that a goal cannot be scored \ndirectly.\nAn indirect free kick must be retaken if the referee fails to signal that the kick is \nindirect and the ball is kicked directly into the goal.\nBall enters the goal\n\u2022\u2002if a direct free kick is kicked directly into the opponents\u2019 goal, \na goal is awarded\n\u2022\u2002if an indirect free kick is kicked directly into the opponents\u2019 goal, \na goal kick is awarded\n\u2022\u2002if a direct or indirect free kick is kicked directly into the team\u2019s own goal, \na corner kick is awarded\n2. Procedure\nAll free kicks are taken from the place where the offence occurred, except:\n\u2022\u2002indirect free kicks to the attacking team for an offence inside the opponents\u2019 \ngoal area are taken from the nearest point on the goal area line which runs \nparallel to the goal line\n\u2022\u2002free kicks to the defending team in their goal area may be taken from \nanywhere in that area\nFree Kicks\n\n126\n\u2022\u2002free kicks for offences involving a player entering, re-entering or leaving \nthe field of play without permission are taken from the position of the ball \nwhen play was stopped. However, if a player commits an offence off the field \nof play, play is restarted with a free kick taken on the boundary line nearest \nto where the offence occurred; for direct free kick offences, a penalty kick is \nawarded if this is within the offender\u2019s penalty area\n\u2022\u2002where the Law designates another position (see Laws 3, 11, 12)\nThe ball:\n\u2022\u2002must be stationary and the kicker must not touch the ball again until it has \ntouched another player\n\u2022\u2002is in play when it is kicked and clearly moves\nUntil the ball is in play, all opponents must remain:\n\u2022\u2002at least 9.15 m (10 yds) from the ball, unless they are on their own goal line \nbetween the goalposts\n\u2022\u2002outside the penalty area for free kicks inside the opponents\u2019 penalty area\nWhere three or more defending team players form a \u2018wall\u2019, all attacking team \nplayers must remain at least 1 m (1 yd) from the \u2018wall\u2019 until the ball is in play.\nA free kick can be taken by lifting the ball with a foot or both feet \nsimultaneously.\nFeinting to take a free kick to confuse opponents is permitted as part of \nfootball.\nIf a player, while correctly taking a free kick, deliberately kicks the ball at \nan opponent in order to play the ball again but not in a careless or reckless \nmanner or using excessive force, the referee allows play to continue.\n\n127\n3. Offences and sanctions\nIf, when a free kick is taken, an opponent is closer to the ball than the required \ndistance, the kick is retaken unless the advantage can be applied; but if a player \ntakes a free kick quickly and an opponent who is less than 9.15 m (10 yds) from \nthe ball intercepts it, the referee allows play to continue. However, an opponent \nwho deliberately prevents a free kick being taken quickly must be cautioned \nfor delaying the restart of play.\nIf, when a free kick is taken, an attacking team player is less than 1 m (1 yd) \nfrom a \u2018wall\u2019 formed by three or more defending team players, an indirect free \nkick is awarded.\nIf, when a free kick is taken by the defending team inside its penalty area, any \nopponents are inside the penalty area because they did not have time to leave, \nthe referee allows play to continue. If an opponent who is in the penalty area \nwhen the free kick is taken, or enters the penalty area before the ball is in play, \ntouches or challenges for the ball before it is in play, the free kick is retaken.\nIf, after the ball is in play, the kicker touches the ball again before it has \ntouched another player, an indirect free kick is awarded; if the kicker commits \na handball offence:\n\u2022\u2002a direct free kick is awarded\n\u2022\u2002a penalty kick is awarded if the offence occurred inside the kicker\u2019s penalty \narea unless the kicker was the goalkeeper in which case an indirect free kick \nis awarded\nLaws of the Game 2025/26 | Law 13 | Free Kicks\n\nLaw\n14\n\nLaws of the Game 2025/26 | Law 14 | The Penalty Kick 129\nA penalty kick is awarded if a player commits a direct free kick offence inside \ntheir penalty area or off the field as part of play as outlined in Laws 12 and 13.\nA goal may be scored directly from a penalty kick.\n1. Procedure \nThe ball must be stationary, with part of the ball touching or overhanging the \ncentre of the penalty mark, and the goalposts, crossbar and goal net must not \nbe moving.\nThe player taking the penalty kick must be clearly identified.\nThe defending goalkeeper must remain on the goal line, facing the kicker, \nbetween the goalposts, until the ball is kicked. The goalkeeper must not behave \nin a way that unfairly distracts the kicker, e.g. delay the taking of the kick or \ntouch the goalposts, crossbar or goal net.\nThe players other than the kicker and goalkeeper must be:\n\u2022\u2002at least 9.15 m (10 yds) from the penalty mark\n\u2022\u2002behind the penalty mark\n\u2022\u2002inside the field of play\n\u2022\u2002outside the penalty area\nAfter the players have taken positions in accordance with this Law, the referee \nsignals for the penalty kick to be taken.\nThe player taking the penalty kick must kick the ball forward; backheeling is \npermitted provided the ball moves forward.\nWhen the ball is kicked, the defending goalkeeper must have at least part of \none foot touching, in line with, or behind, the goal line.\nThe Penalty Kick\n\n130\nThe ball is in play when it is kicked and clearly moves.\nThe kicker must not play the ball again until it has touched another player.\nThe penalty kick is completed when the ball stops moving, goes out of play or\nthe referee stops play for any offence.\nAdditional time is allowed for a penalty kick to be taken and completed at the \nend of each half of the match or extra time. When additional time is allowed, \nthe penalty kick is completed when, after the kick has been taken, the ball \nstops moving, goes out of play, is played by any player (including the kicker) \nother than the defending goalkeeper, or the referee stops play for an offence by \nthe kicker or the kicker\u2019s team. If a defending team player (including the \ngoalkeeper) commits an offence and the penalty is missed/saved, the penalty \nis retaken.\n2. Offences and sanctions\nOnce the referee has signalled for a penalty kick to be taken, the kick must be \ntaken; if it is not taken, the referee may take disciplinary action before \nsignalling again for the kick to be taken.\nIf, before the ball is in play, one of the following occurs:\n\u2022\u2002a team-mate of the player taking the penalty kick is penalised for \nencroachment only if:\n\u2022 the encroachment clearly impacted on the goalkeeper; or\n\u2022 the encroaching player plays the ball or challenges an opponent for the \nball and then scores, attempts to score or creates a goal-scoring \nopportunity\n\u2022\u2002a team-mate of the goalkeeper is penalised for encroachment only if:\n\u2022 the encroachment clearly impacted on the kicker; or\n\u2022 the encroaching player plays the ball or challenges an opponent for the \nball and this prevents the opponents from scoring, attempting to score or \ncreating a goal-scoring opportunity\n\n131\n\u2022\u2002the player taking the penalty kick or a team-mate offends:\n\u2022 if the ball enters the goal, the kick is retaken\n\u2022 if the ball does not enter the goal, the referee stops play and restarts with \nan indirect free kick \nexcept for the following when play will be stopped and restarted with an \nindirect free kick, regardless of whether or not a goal is scored:\n\u2022 a penalty kick is kicked backwards\n\u2022 a team-mate of the identified kicker takes the kick; the referee cautions \nthe player who took the kick\n\u2022 feinting to kick the ball once the kicker has completed the run-up (feinting \nin the run-up is permitted); the referee cautions the kicker\n\u2022\u2002the goalkeeper offends:\n\u2022 if the ball enters the goal, a goal is awarded\n\u2022 if the ball misses the goal or rebounds from the crossbar or goalpost(s), \nthe kick is only retaken if the goalkeeper\u2019s offence clearly impacted on the \nkicker \n\u2022 if the ball is prevented from entering the goal by the goalkeeper, the kick is \nretaken\n If the goalkeeper\u2019s offence results in the kick being retaken, the goalkeeper \nis warned for the first offence in the game and cautioned for any subsequent \noffence(s) in the game\n\u2022\u2002a team-mate of the goalkeeper offends:\n\u2022 if the ball enters the goal, a goal is awarded\n\u2022 if the ball does not enter the goal, the kick is retaken\n\u2022\u2002a player of both teams offends, the kick is retaken unless a player commits \na more serious offence (e.g. \u2018illegal\u2019 feinting) \n\u2022\u2002both the goalkeeper and the kicker commit an offence at the same time, the \nkicker is cautioned and play restarts with an indirect free kick to the \ndefending team\nLaws of the Game 2025/26 | Law 14 | The Penalty Kick\n\n132\nIf, after the penalty kick has been taken:\n\u2022\u2002the kicker touches the ball again before it has touched another player:\n\u2022 an indirect free kick (or direct free kick for a handball offence) is awarded \n\u2022\u2002the ball is touched by an outside agent as it moves forward:\n\u2022 the kick is retaken unless the ball is going into the goal and the interference \ndoes not prevent the goalkeeper or a defending player playing the ball, in \nwhich case the goal is awarded if the ball enters the goal (even if contact was \nmade with the ball) unless the interference was by the attacking team\n\u2022\u2002the ball rebounds into the field of play from the goalkeeper, the crossbar or \nthe goalposts and is then touched by an outside agent:\n\u2022 the referee stops play\n\u2022 play is restarted with a dropped ball at the position where it touched the \noutside agent\n\n133\n3. Summary table\nOutcome of the penalty kick\nGoal No goal\nEncroachment \nby attacking player\nImpact: penalty is retaken\nNo impact: goal\nImpact: indirect free kick\nNo impact: no retake\nEncroachment \nby defending player\nImpact: goal\nNo impact: goal\nImpact: penalty is retaken\nNo impact: no retake\nEncroachment by \ndefending and attacking \nplayer\nImpact: penalty is retaken\nNo impact: goal\nImpact: penalty is retaken\nNo impact: no retake\nOffence \nby goalkeeper\nGoal\nNot saved: penalty is not \nretaken (unless kicker is \nclearly impacted) \nSaved: penalty is retaken \nand warning for goalkeeper; \ncaution for any further \noffence(s)\nGoalkeeper and kicker\noffend at the same time\nIndirect free kick and \ncaution for kicker\nIndirect free kick and \ncaution for kicker\nBall kicked \nbackwards\nIndirect free kick Indirect free kick\n\u2018Illegal\u2019 feinting\nIndirect free kick and \ncaution for kicker\nIndirect free kick and \ncaution for kicker\nWrong kicker\nIndirect free kick and \ncaution for wrong kicker\nIndirect free kick and \ncaution for wrong kicker\nLaws of the Game 2025/26 | Law 14 | The Penalty Kick\n\nLaw\n15\n\nLaws of the Game 2025/26 | Law 15 | The Throw-in 135\nA throw-in is awarded to the opponents of the player who last touched the \nball when the whole of the ball passes over the touchline, on the ground or \nin the air.\nA goal cannot be scored directly from a throw-in:\n\u2022\u2002if the ball enters the opponents\u2019 goal \u2013 a goal kick is awarded\n\u2022\u2002if the ball enters the thrower\u2019s goal \u2013 a corner kick is awarded\n1. Procedure\nAt the moment of delivering the ball, the thrower must:\n\u2022\u2002stand facing the field of play\n\u2022\u2002have part of each foot on the touchline or on the ground outside the \ntouchline\n\u2022\u2002throw the ball with both hands from behind and over the head from \nthe point where it left the field of play\nAll opponents must stand at least 2 m (2 yds) from the point on the touchline \nwhere the throw-in is to be taken.\nThe ball is in play when it enters the field of play. If the ball touches the \nground before entering, the throw-in is retaken by the same team from the \nsame position. If the throw-in is not taken correctly, it is retaken by the \nopposing team.\nIf a player, while correctly taking a throw-in, deliberately throws the ball at an \nopponent in order to play the ball again but not in a careless or a reckless \nmanner or using excessive force, the referee allows play to continue.\nThe thrower must not touch the ball again until it has touched another player.\nThe Throw-in\n\n136\n2. Offences and sanctions \nIf, after the ball is in play, the thrower touches the ball again before it has \ntouched another player, an indirect free kick is awarded; if the thrower \ncommits a handball offence:\n\u2022\u2002a direct free kick is awarded\n\u2022\u2002a penalty kick is awarded if the offence occurred inside the thrower\u2019s penalty \narea unless the ball was handled by the defending team\u2019s goalkeeper, in \nwhich case an indirect free kick is awarded\nAn opponent who unfairly distracts or impedes the thrower (including moving\ncloser than 2 m (2 yds) to the place where the throw-in is to be taken) is \ncautioned for unsporting behaviour, and if the throw-in has been taken, an \nindirect free kick is awarded.\nFor any other offence, the throw-in is taken by a player of the opposing team.\n\n137\n\nLaw\n16\n\nLaws of the Game 2025/26 | Law 16 | The Goal Kick 139\nA goal kick is awarded when the whole of the ball passes over the goal line, on \nthe ground or in the air, having last touched a player of the attacking team, and \na goal is not scored (see also Laws 8, 10, 13 and 15).\nA goal may be scored directly from a goal kick, but only against the opposing \nteam; if the ball directly enters the kicker\u2019s goal, a corner kick is awarded to \nthe opponents.\n1. Procedure\n\u2022\u2002The ball must be stationary and is kicked from any point within the goal \narea by a player of the defending team\n\u2022\u2002The ball is in play when it is kicked and clearly moves\n\u2022\u2002Opponents must be outside the penalty area until the ball is in play\n2. Offences and sanctions\nIf, after the ball is in play, the kicker touches the ball again before it has \ntouched another player, an indirect free kick is awarded; if the kicker commits \na handball offence:\n\u2022\u2002a direct free kick is awarded\n\u2022\u2002a penalty kick is awarded if the offence occurred inside the kicker\u2019s penalty \narea, unless the kicker was the goalkeeper, in which case an indirect free kick \nis awarded\nIf, when a goal kick is taken, any opponents are inside the penalty area because \nthey did not have time to leave, the referee allows play to continue. If an \nopponent who is in the penalty area when the goal kick is taken, or enters the \npenalty area before the ball is in play, touches or challenges for the ball before \nit is in play, the goal kick is retaken.\nThe Goal Kick\n\n140\nIf a player enters the penalty area before the ball is in play and fouls or is \nfouled by an opponent, the goal kick is retaken and the offender may be \ncautioned or sent off, depending on the offence.\nFor any other offence, the kick is retaken.\n\n141\n\nLaw\n17\n\nLaws of the Game 2025/26 | Law 17 | The Corner Kick 143\nA corner kick is awarded when the whole of the ball passes over the goal line, \non the ground or in the air, having last touched a player of the defending team, \nand a goal is not scored (see also Laws 8, 12, 13, 15 and 16).\nA goal may be scored directly from a corner kick, but only against the opposing \nteam; if the ball directly enters the kicker\u2019s goal, a corner kick is awarded to \nthe opponents.\n1. Procedure\n\u2022\u2002The ball must be placed in the corner area nearest to the point where the \nball passed over the goal line or the goalkeeper\u2019s position when penalised\n\u2022\u2002The ball must be stationary and is kicked by a player of the attacking team\n\u2022\u2002The ball is in play when it is kicked and clearly moves; it does not need to \nleave the corner area\n\u2022\u2002The corner flagpost must not be moved\n\u2022\u2002Opponents must remain at least 9.15 m (10 yds) from the corner arc until \nthe ball is in play\n2. Offences and sanctions\nIf, after the ball is in play, the kicker touches the ball again before it has \ntouched another player, an indirect free kick is awarded; if the kicker commits \na handball offence:\n\u2022\u2002a direct free kick is awarded\n\u2022\u2002a penalty kick is awarded if the offence occurred inside the kicker\u2019s penalty \narea, unless the kicker was the goalkeeper, in which case an indirect free kick \nis awarded\nThe Corner Kick\n\n144\nIf a player, while correctly taking a corner kick, deliberately kicks the ball at an \nopponent in order to play the ball again but not in a careless or reckless \nmanner or using excessive force, the referee allows play to continue.\nFor any other offence, the kick is retaken.\n\n145\n\nVideo\nassistant\nreferee (VAR) \nprotocol\n\n147\nThe VAR protocol, as far as possible, conforms to the principles and philosophy \nof the Laws of the Game.\nThe use of video assistant referees (VARs) is only permitted where the match/\ncompetition organiser has fulfilled all the Implementation Assistance and \nApproval Programme (IAAP) requirements as set out in FIFA\u2019s IAAP documents, \nand has received written permission from FIFA.\n1. Principles\nThe use of VARs in football matches is based on a number of principles, all of \nwhich must apply in every match using VARs.\n1. A video assistant referee (VAR) is a match official, with independent \naccess to match footage, who may assist the referee only in the event of a \n\u2018clear and obvious error\u2019 or \u2018serious missed incident\u2019 in relation to:\na. Goal/no goal\nb. Penalty/no penalty\nc. Direct red card (not second yellow card/caution)\nd. Mistaken identity (when the referee cautions or sends off the \nwrong player of the offending team)\n2. The referee must always make a decision, i.e. the referee is not permitted to \ngive \u2018no decision\u2019 and then use the VAR to make the decision; a decision to \nallow play to continue after an alleged offence can be reviewed. \n3. The original decision given by the referee will not be changed unless \nthe video review clearly shows that the decision was a \u2018clear and \nobvious error\u2019. \nProtocol \u2013 \nprinciples, practicalities \nand procedures \nLaws of the Game 2025/26 | VAR protocol\n\n148\n4. Only the referee can initiate a \u2018review\u2019; the VAR (and other match officials) \ncan only recommend a \u2018review\u2019 to the referee.\n5. The final decision is always taken by the referee, either based on \ninformation from the VAR or after the referee has undertaken an \u2018on-field \nreview\u2019 (OFR).\n6. There is no time limit for the review process as accuracy is more important \nthan speed.\n7. The players and team officials must not surround the referee or attempt to \ninfluence if a decision is reviewed, the review process or the final decision. \n8. The referee must remain \u2018visible\u2019 during the review process to ensure \ntransparency.\n9. If play continues after an incident which is then reviewed, any disciplinary \naction taken/required during the post-incident period is not cancelled, \neven if the original decision is changed (except a caution/sending-off for \nstopping or interfering with a promising attack or DOGSO). \n10. If play has stopped and been restarted, the referee may not undertake a \n\u2018review\u2019 except for a case of mistaken identity or for a potential sending-off \noffence relating to violent conduct, spitting, biting or extremely offensive, \ninsulting and/or abusive action(s). \n11. The period of play before and after an incident that can be reviewed is \ndetermined by the Laws of the Game and VAR protocol.\n12. As the VAR will automatically \u2018check\u2019 every situation/decision, there is no \nneed for coaches or players to request a \u2018review\u2019. \n2. Reviewable match-changing decisions/incidents\nThe referee may receive assistance from the VAR only in relation to four \ncategories of match-changing decisions/incidents. In all these situations, the \nVAR is only used after the referee has made a (first/original) decision \n(including allowing play to continue), or if a serious incident is missed/not \nseen by the match officials. \nThe referee\u2019s original decision will not be changed unless there was a \u2018clear \nand obvious error\u2019 (this includes any decision made by the referee based on \ninformation from another match official e.g. offside).\n\n149\nThe categories of decision/incident which may be reviewed in the event of a \npotential \u2018clear and obvious error\u2019 or \u2018serious missed incident\u2019 are:\na. Goal/no goal\n\u2022\u2002attacking team offence in the build-up to or scoring of the goal \n(handball, foul, offside etc.)\n\u2022\u2002ball out of play prior to the goal\n\u2022\u2002goal/no goal decisions\n\u2022\u2002offence by goalkeeper and/or kicker at the taking of a penalty kick or\nencroachment by an attacker or defender who becomes directly \ninvolved in play if the penalty kick rebounds from the goalpost, \ncrossbar or goalkeeper\nb. Penalty kick/no penalty kick\n\u2022\u2002attacking team offence in the build-up to the penalty incident \n(handball, foul, offside etc.)\n\u2022\u2002ball out of play prior to the incident\n\u2022\u2002location of offence (inside or outside the penalty area)\n\u2022\u2002penalty kick incorrectly awarded\n\u2022\u2002penalty kick offence not penalised\nc. Direct red cards (not second yellow card/caution)\n\u2022\u2002DOGSO (especially position of offence and positions of other players)\n\u2022\u2002serious foul play (or reckless challenge)\n\u2022\u2002violent conduct, biting or spitting at another person\n\u2022\u2002using offensive, insulting or abusive action(s)\nd. Mistaken identity (red or yellow card)\nIf the referee penalises an offence and then gives the wrong player from \nthe offending (penalised) team a yellow or red card, the identity of the \noffender can be reviewed; the actual offence itself cannot be reviewed \nunless it relates to a goal, penalty incident or direct red card.\nLaws of the Game 2025/26 | VAR protocol\n\n150\n3. Practicalities \nThe use of VARs during a match involves the following practical arrangements:\n\u2022\u2002The VAR watches the match in the video operation room (VOR) assisted by \none or more assistant VARs (AVARs)\n\u2022\u2002Depending on the number of camera angles and other considerations, there \nmay be more than one AVAR and one or more replay operators (ROs)\n\u2022\u2002Only authorised persons are allowed to enter the VOR or communicate with \nthe VAR/AVAR/RO during the match\n\u2022\u2002The VAR has independent access to, and replay control of, TV broadcast \nfootage \n\u2022\u2002The VAR is connected to the communication system being used by the match \nofficials and can hear everything they say; the VAR can only speak to the \nreferee by pushing a button (to avoid the referee being distracted by \nconversations in the VOR)\n\u2022\u2002If the VAR is busy with a \u2018check\u2019 or a \u2018review\u2019, the AVAR may speak to the \nreferee, especially if the game needs to be stopped or to ensure play does \nnot restart\n\u2022\u2002If the referee decides to view the replay footage, the VAR will select the best \nangle/replay speed; the referee can request other/additional angles/speeds\n4. Procedures\nOriginal decision\n\u2022\u2002The referee and other match officials must always make an initial decision \n(including any disciplinary action) as if there was no VAR (except for a \n\u2018missed\u2019 incident)\n\u2022\u2002The referee and other match officials are not permitted to give \u2018no decision\u2019 \nas this will lead to \u2018weak/indecisive\u2019 officiating, too many \u2018reviews\u2019 and \nsignificant problems if there is a technology failure \n\u2022\u2002The referee is the only person who can make the final decision; the VAR has \nthe same status as the other match officials and can only assist the referee\n\n151\n\u2022\u2002Delaying the flag/whistle for an offence is only permissible in a very clear \nattacking situation when a player is about to score a goal or has a clear run \ninto/towards the opponents\u2019 penalty area\n\u2022\u2002If an assistant referee delays a flag for an offence, the assistant referee must \nraise the flag if the attacking team scores a goal, is awarded a penalty kick, \nfree kick, corner kick or throw-in, or retains possession of the ball after the \ninitial attack has ended; in all other situations, the assistant referee should \ndecide whether or not to raise the flag, depending on the requirements of the \ngame\nCheck\n\u2022\u2002The VAR automatically \u2018checks\u2019 the TV camera footage for every potential \nor actual goal, penalty or direct red card decision/incident, or a case of \nmistaken identity, using different camera angles and replay speeds \n\u2022\u2002The VAR can \u2018check\u2019 the footage in normal speed and/or in slow motion but, \nin general, slow-motion replays should only be used for facts, e.g. position of \noffence/player, point of contact for physical offences and handball, ball out of \nplay (including goal/no goal); normal speed should be used for the \u2018intensity\u2019 \nof an offence or to decide if it was a handball offence\n\u2022\u2002If the \u2018check\u2019 does not indicate a \u2018clear and obvious error\u2019 or \u2018serious missed \nincident\u2019, there is usually no need for the VAR to communicate with the \nreferee \u2013 this is a \u2018silent check\u2019; however, it sometimes helps the referee/\nassistant referee to manage the players/match if the VAR confirms that no \n\u2018clear and obvious error\u2019 or \u2018serious missed incident\u2019 occurred\n\u2022\u2002If the restart of play needs to be delayed for a \u2018check\u2019, the referee will signal \nthis by clearly holding a finger to the earpiece/headset and extending the \nother hand/arm; this signal must be maintained until the \u2018check\u2019 is complete \nas it announces that the referee is receiving information (which may be from \nthe VAR or another match official)\n\u2022\u2002If the \u2018check\u2019 indicates a probable \u2018clear and obvious error\u2019 or \u2018serious missed \nincident\u2019, the VAR will communicate this information to the referee, who will \nthen decide whether or not to initiate a \u2018review\u2019\nLaws of the Game 2025/26 | VAR protocol\n\n152\nReview\n\u2022\u2002The referee can initiate a \u2018review\u2019 for a potential \u2018clear and obvious error\u2019 or \n\u2018serious missed incident\u2019 when:\n\u2022 the VAR (or another match official) recommends a \u2018review\u2019\n\u2022 the referee suspects that something serious has been \u2018missed\u2019\n\u2022\u2002If play has already stopped, the referee delays the restart \n\u2022\u2002If play has not already stopped, the referee stops play when the ball is next in \na neutral zone/situation (usually when neither team is in an attacking move) \nand shows the \u2018TV signal\u2019 \n\u2022\u2002The VAR describes to the referee what can be seen on the TV replay(s) and \nthe referee then:\n\u2022 shows the \u2018TV signal\u2019 (if not already shown) and goes to the referee review \narea to view replay footage \u2013 \u2018on-field review\u2019 (OFR) \u2013 before making a \nfinal decision. The other match officials will not review the footage unless, \nin exceptional circumstances, asked to do so by the referee\nor\n\u2022 makes a final decision based on the referee\u2019s own perception and the \ninformation from the VAR, and, where appropriate, input from other match \nofficials \u2013 \u2018VAR-only review\u2019\n\u2022\u2002At the end of both review processes, the referee must show the \u2018TV signal\u2019 \nimmediately followed by the final decision \n\u2022\u2002For subjective decisions, e.g. intensity of a foul challenge, interference at \noffside, handball considerations, an \u2018on-field review\u2019 (OFR) is appropriate\n\u2022\u2002For factual decisions, e.g. position of an offence or player (offside), point of \ncontact (handball/foul), location (inside or outside the penalty area), ball out \nof play etc. a \u2018VAR-only review\u2019 is usually appropriate but an \u2018on-field review\u2019 \n(OFR) can be used for a factual decision if it will help manage the players/\nmatch or \u2018sell\u2019 the decision (e.g. a crucial match-deciding decision late in the \ngame)\n\u2022\u2002The referee can request different cameras angles/replay speeds but, in \ngeneral, slow-motion replays should only be used for facts, e.g. position of \noffence/player, point of contact for physical offences and handball, ball out of \n\nLaws of the Game 2025/26 | VAR protocol 153\nplay (including goal/no goal); normal speed should be used for the \u2018intensity\u2019 \nof an offence or to decide if it was a handball offence\n\u2022\u2002For decisions/incidents relating to goals, penalty/no penalty and red cards \nfor denying an obvious goal-scoring opportunity (DOGSO), it may be \nnecessary to review the attacking phase of play which led directly to the \ndecision/incident; this may include how the attacking team gained \npossession of the ball in open play\n\u2022\u2002The Laws of the Game do not allow restart decisions (corner kicks, throw-ins \netc.) to be changed once play has restarted, so they cannot be reviewed\n\u2022\u2002If play has stopped and restarted, the referee may only undertake a \u2018review\u2019, \nand take the appropriate disciplinary sanction, for a case of mistaken \nidentity or for a potential sending-off offence relating to violent conduct, \nspitting, biting or extremely offensive, insulting and/or abusive action(s)\n\u2022\u2002The review process should be completed as efficiently as possible, but the \naccuracy of the final decision is more important than speed. For this reason, \nand because some situations are complex with several reviewable decisions/\nincidents, there is no maximum time limit for the review process \nFinal decision\n\u2022\u2002When the review process is completed, the referee must show the \u2018TV signal\u2019 \nand communicate the final decision; competitions may also implement a \nsystem in which the referee publicly explains and announces decisions \nfollowing a VAR \u2018review\u2019 or lengthy VAR \u2018check\u2019, as outlined in the FIFA \nguidelines and the VAR Handbook\n\u2022\u2002The referee will then take/change/rescind any disciplinary action (where \nappropriate) and restart play in accordance with the Laws of the Game\nPlayers, substitutes and team officials\n\u2022\u2002As the VAR will automatically \u2018check\u2019 every situation/incident, there is no \nneed for coaches or players to request a \u2018check\u2019 or \u2018review\u2019\n\u2022\u2002Players, substitutes and team officials must not attempt to influence \nor interfere with the review process, including when the final decision is \ncommunicated\n\n154\n\u2022\u2002During the review process, players should remain on the field of play; \nsubstitutes and team officials should remain off the field of play\n\u2022\u2002A player/substitute/substituted player/team official who excessively shows \nthe \u2018TV signal\u2019 or enters the RRA will be cautioned\n\u2022\u2002A player/substitute/substituted player/team official who enters the VOR will \nbe sent off\nMatch validity\nIn principle, a match is not invalidated because of:\n\u2022\u2002malfunction(s) of the VAR technology (as for goal line technology (GLT))\n\u2022\u2002wrong decision(s) involving the VAR (as the VAR is a match official) \n\u2022\u2002decision(s) not to review an incident\n\u2022\u2002review(s) of a non-reviewable situation/decision \nIncapacitated VAR, AVAR or replay operator\nLaw 6 \u2013 The Other Match Officials stipulates: \u2018Competition rules must state \nclearly who replaces a match official who is unable to start or continue and any \nassociated changes.\u2019 In matches using VARs, this also applies to replay \noperators. \nAs special training and qualifications are needed to be a video match official \n(VMO)/replay operator, the following principles must be included in \ncompetition rules: \n\u2022\u2002A VAR, AVAR or replay operator who is unable to start or continue may only \nbe replaced by someone who is qualified for that role\n\u2022\u2002If no qualified replacement can be found for the VAR or replay operator,* the \nmatch must be played/continue without the use of VARs\n\u2022\u2002If no qualified replacement can be found for the AVAR,* the match must be \nplayed/continue without the use of VARs unless, in exceptional \ncircumstances, both teams agree in writing that the match may be played/\ncontinue with only the VAR and replay operator\n*This does not apply where there is more than one AVAR/replay operator.\n\n155\n\nFIFA Quality \nProgramme \n\n157\nThe FIFA Quality Programme sets criteria, based on well-founded research, for \nproducts, playing surfaces and technologies used in the game of football. In \naddition to mandatory quality requirements in some fields of application, \nuniform recommendations are offered in other areas, on the basis of which \ncompetition organisers can further specify their own regulations.\nIndependent testing institutes verify the functionality of the products, playing \nsurfaces and technologies in accordance with the respective standard. The \ninstitutes conducting these tests are subject to the approval of FIFA. The \nfollowing quality marks identify those products, playing surfaces and \ntechnologies tested and certified to the prevailing requirements:\nFIFA Basic*\nThe test requirements for this standard are designed to identify products that \nfulfil basic performance, accuracy, safety and durability criteria for football. \nThe focus is on setting minimum standards while ensuring affordability for use \nat all levels of the game.\nFIFA Quality\nThe test requirements emphasise the durability and safety of these products, \nplaying surfaces and technologies more than for the FIFA Basic standard. Basic \nperformance and accuracy criteria are tested, but the main focus is on ensuring \nextensive use.\nFIFA Quality \nProgramme \nLaws of the Game 2025/26 | FIFA Quality Programme\n\n158\nFIFA Quality Pro\nThe emphasis of the test requirements is on first-class performance, accuracy \nand safety. Products, playing surfaces and technologies with this quality mark \nare designed for optimal performance and use at the highest level.\nFor more information on the FIFA Quality Programme, the \nindividual standards and the certified products, playing surfaces \nand technologies, visit \nhttps://www.fifa.com/technical/football-technology. \n*FIFA Basic is replacing the International Match Standard (IMS). Footballs and \nplaying surfaces tested to this previous standard remain eligible for use until \ntheir certification expires.\n\n159\n\nLaw\nchanges\n2025/26\n\nLaws of the Game 2025/26 | Law changes 2025/26 161\nLaw 3 \u2013 The Players\n\u2022\u2002Competitions have the option of implementing the \u2018Only the captain\u2019 \nguidelines\nLaw 5 \u2013 The Referee\n\u2022\u2002Signal to be used by referees to count down the last five seconds of the \neight-second restriction on goalkeepers controlling the ball with their \nhand(s)/arm(s)\nLaw 8 \u2013 The Start and Restart of Play \u2013 Dropped ball\n\u2022\u2002If, when play was stopped, the ball was:\n\u2022 inside the penalty area \u2013 the ball is dropped for the defending team \ngoalkeeper in their penalty area\n\u2022 outside the penalty area \u2013 the ball is dropped for a player of the team that \nhas or would have gained possession if this is clear to the referee; \notherwise, it is dropped for a player of the team that last touched it. The \nball is dropped at its position when play was stopped\nLaw 9 \u2013 The Ball in and out of Play\n\u2022\u2002Indirect free kick and no disciplinary sanction when a team official, \nsubstitute, substituted or sent-off player or player who is temporarily off the \nfield of play touches the ball as it is leaving the field of play and there is no \nintention to interfere unfairly\nLaw 11 \u2013 Offside\n\u2022\u2002When the goalkeeper throws the ball, the last point of contact should be used \nfor the purpose of determining an offside position\nOutline summary \nof Law changes \n\n162\nLaw 12 \u2013 Fouls and Misconduct\n\u2022\u2002A goalkeeper who controls the ball with their hand(s)/arm(s) for more than \neight seconds will be penalised, with a corner kick being awarded to the \nother team\nLaw 16 \u2013 The Goal Kick\n\u2022\u2002Reference to other Laws detailing situations which result in a goal kick\nLaw 17 \u2013 The Corner Kick\n\u2022\u2002Reference to other Laws detailing situations which result in a corner kick\n\u2022\u2002Kick to be taken from the corner area nearest to the goalkeeper\u2019s position \nwhen penalised\nVideo assistant referee (VAR) protocol\n\u2022\u2002Competitions have the option for the referee to make an announcement after \na VAR \u2018review\u2019 or lengthy VAR \u2018check\u2019\n\n163\n\n164\nThe following are the changes to the Laws of the Game for the 2025/26 edition. \nFor each change, the amended or additional wording is provided together with \nthe previous wording, where appropriate, followed by an explanation of the \nchange.\nKey \nThe main Law changes are underlined in yellow and highlighted in the margin. \nEditorial changes are underlined. \nYC = yellow card (caution); RC = red card (sending-off).\nDetails of \nall Law changes \nLaw 3 \u2013 The Players (p. 61)\n10. Team captain\nAdditional text\nEach team must have a captain on the field of play who wears an identifying \narmband. The team captain has no special status or privileges but has a \ndegree of responsibility for the behaviour of the team.\nCompetitions may implement the \u2018Only the captain\u2019 guidelines listed under \n\u2018Notes and modifications\u2019.\nExplanation\nCompetitions are encouraged to use the \u2018Only the captain\u2019 guidelines to \nimprove on-field behaviour and to enhance cooperation and strengthen the \nrapport between the players and the referee.\n\nLaws of the Game 2025/26 | Law changes 2025/26 165\nLaw 5 \u2013 The Referee (p. 76)\n6. Referee signals\n(\u2026)\nCountdown for the last five seconds of the eight-second restriction on \ngoalkeepers controlling the ball with their hand(s)/arm(s)\nLaw 8 \u2013 The Start and Restart of Play (p. 92)\n2. Dropped ball\nAmended text\nProcedure\n\u2022 The ball is dropped for the defending team goalkeeper in their penalty area if, \nwhen play was stopped:\n\u00b7 the ball was in the penalty area or\n\u00b7 the last touch of the ball was in the penalty area \n\u2022 In all other cases, the referee drops the ball for one player of the team that last \ntouched the ball at the position where it last touched a player, an outside agent \nor, as outlined in Law 9.1, a match official\n\u2022 If, when play was stopped:\n\u00b7 the ball was inside the penalty area, the referee drops it for the defending \nteam goalkeeper in their penalty area\n\n166\nLaw 9 \u2013 The Ball in and out of Play (p. 95)\n2. Ball in play\nAdditional text\nThe ball is in play at all other times (\u2026) and remains on the field of play.\nIf, without intending to interfere with play unfairly, a team official, substitute, \nsubstituted or sent-off player or player who is temporarily off the field of play \n(injury, adjusting equipment etc.) touches the ball while it is still in play but \nwhen it is clearly leaving the field of play, this is penalised with an indirect free \nkick; there is no sanction.\nExplanation\nThere are times when a coach, substitute or player who is temporarily off the \nfield of play (among others) touches the ball as it is going out of play with the \nintention of helping the game restart quickly. In such cases, an indirect free kick \nwill be awarded but there will be no disciplinary sanction, unless such a sanction \nis to be issued for persistently leaving the technical area.\n\u00b7 the ball was outside the penalty area, the referee drops it for one player of \nthe team that has or would have gained possession if this can be determined \nby the referee; otherwise, it is dropped for one player of the team that last \ntouched it. The ball is dropped at its position when play was stopped\n\u2022 (\u2026)\nExplanation\nThere are times when the ball would clearly have gone to an opponent of the \nteam that last touched the ball. In such instances, it is fairer for the ball to be \ndropped for the team that would have gained possession, as long as this is clear \nto the referee. Outside the penalty area, the ball will now be dropped at its \nposition when play was stopped.\n\nLaws of the Game 2025/26 | Law changes 2025/26 167\nLaw 11 \u2013 Offside (p. 103)\n2. Offside offence\nAdditional text\n*The first point of contact of the \u2018play\u2019 or \u2018touch\u2019 of the ball should be used; \nhowever, when the ball is thrown by the goalkeeper, the last point of contact \nshould be used.\nExplanation\nThe first point of contact with the ball is used when determining whether a \nplayer is in an offside position. However, when the ball is thrown by the \ngoalkeeper, the last point of contact should be used, as this provides a clearer \nand more consistent reference point.\nLaw 12 \u2013 Fouls and Misconduct (p. 113)\n2. Indirect free kick\nAmended text\n(\u2026)\nAn indirect free kick is awarded if a goalkeeper, inside their penalty area, \ncommits any of the following offences:\n\u2022 controls the ball with the hand/arm for more than six seconds before releasing it\n\u2022 touches the ball with the hand/arm after releasing it and before it has touched \nanother player\n\u2022 touches the ball with the hand/arm, unless the goalkeeper has clearly kicked \nor attempted to kick the ball to release it into play, after:\n\u00b7 it has been deliberately kicked to the goalkeeper by a team-mate\n\u00b7 receiving it directly from a throw-in taken by a team-mate\nA goalkeeper is considered to be in control of the ball with the hand(s) when:\n\u2022 the ball is between the hands or between the hand and any surface (e.g. \nground, own body) or by touching it with any part of the hands or arms, except \nif the ball rebounds from the goalkeeper or the goalkeeper has made a save\n\u2022 holding the ball in the outstretched open hand \n\u2022 bouncing it on the ground or throwing it in the air\n\n168\nRenumbering of the following subsections as follows: (p. 113, 121)\n4. Disciplinary action\n5. Restart of play after fouls and misconduct\nA goalkeeper cannot be challenged by an opponent when in control of the ball \nwith the hand(s).\n(\u2026)\n3. Corner kick\nA corner kick is awarded if a goalkeeper, inside their penalty area, controls the \nball with their hand(s)/arm(s) for more than eight seconds before releasing it. \nA goalkeeper is considered to be in control of the ball with their hand(s)/arm(s) \nwhen:\n\u2022 the ball is between their hands/arms or between their hand(s)/arm(s) and \nany surface (e.g. ground, own body)\n\u2022 holding the ball in their outstretched open hand(s)\n\u2022 bouncing it on the ground or throwing it in the air\nThe referee will decide when the goalkeeper has control of the ball and the eight \nseconds begin and will visually count down the last five seconds with a raised \nhand.\nA goalkeeper cannot be challenged by an opponent when in control of the ball \nwith their hand(s)/arm(s).\nExplanation\n\u2022 If a goalkeeper has control of the ball with their hand(s)/arm(s) for more than \neight seconds, the referee will now award a corner kick (rather than an \nindirect free kick) on the side of the field closest to the goalkeeper\u2019s position \nwhen penalised. There is no disciplinary action unless the goalkeeper \nrepeatedly commits the offence.\n\u2022 To assist the goalkeeper, the referee will signal the final five seconds using a \nraised hand.\n\nLaws of the Game 2025/26 | Law changes 2025/26 169\nLaw 16 \u2013 The Goal Kick (p. 139)\nIntroduction\nAdditional text\nA goal kick is awarded when the whole of the ball passes over the goal line, on \nthe ground or in the air, having last touched a player of the attacking team, and a \ngoal is not scored (see also Laws 8, 10, 13 and 15).\nLaw 17 \u2013 The Corner Kick (p. 143)\nIntroduction\nAdditional text\nA corner kick is awarded when the whole of the ball passes over the goal line, on \nthe ground or in the air, having last touched a player of the defending team, and \na goal is not scored (see also Laws 8, 12, 13, 15 and 16).\n(\u2026)\n1. Procedure\nAdditional text\n\u2022 The ball must be placed in the corner area nearest to the point where the ball \npassed over the goal line or the goalkeeper\u2019s position when penalised\n\n170\nGlossary \u2013 Football terms (p. 176)\nDropped ball\nAmended text\nA method of restarting play \u2013 the referee drops the ball for one player of the \nteam that last touched the ball (except in the penalty area where the ball is \ndropped for the goalkeeper); the ball is in play when it touches the ground\nThe restart when play has been stopped by the referee without an offence having \nbeen committed, e.g. due to injury, a defective ball etc. (see Law 8)\nVideo assistant referee (VAR) protocol (p. 153)\n4. Procedures\nAdditional text\nFinal decision\n\u2022 When the review process is completed, the referee must show the \u2018TV signal\u2019 \nand communicate the final decision; competitions may also implement a \nsystem in which the referee publicly explains and announces decisions \nfollowing a VAR \u2018review\u2019 or lengthy VAR \u2018check\u2019, as outlined in the FIFA \nguidelines and the VAR Handbook\n\u2022 (\u2026)\nExplanation\nFollowing successful trials, competitions now have the option of the referee \nannouncing and explaining decisions after a VAR \u2018review\u2019 or lengthy VAR \u2018check\u2019.\n\n171\nPractical guidelines for match officials \u2013 Positioning, movement and teamwork \n(p. 199)\n2. Positioning and teamwork\nAdditional text\nPenalty kick\nThe AR must be positioned at the intersection of the goal line and the penalty area.\nWhere the goal line can be checked for goalkeeper encroachment and goal/no goal\nthrough the use of technology (e.g. GLT, the VAR system), it is recommended that \nthe assistant referee be positioned on the touchline, in line with the penalty \nmark (which is the offside line), as being on the goal line creates a risk that they \nmay not be able to get back into a position to judge offside if the kick rebounds.\nWhere there are AARs, the AAR must be positioned at the intersection of the goal \nline and the goal area and the AR is positioned in line with the penalty mark \n(which is the offside line).\nLaws of the Game 2025/26 | Law changes 2025/26\n\nGlossary\n\n173\nThe IFAB \u2013 The International Football Association Board\nBody composed of the four British FAs and FIFA which is responsible for the \nLaws of the Game worldwide. In principle, changes to the Laws may only be \napproved at the Annual General Meeting usually held in February or March\nFIFA \u2013 F\u00e9d\u00e9ration Internationale de Football Association \nThe governing body responsible for football throughout the world\nConfederation\nBody responsible for football in a continent. The six confederations are AFC\n(Asia), CAF (Africa), Concacaf (North, Central America and Caribbean),\nCONMEBOL (South America), OFC (Oceania) and UEFA (Europe)\nNational football association\nBody responsible for football in a country\nThe Glossary contains words/phrases which need clarification or explanation \nbeyond the detail in the Laws and/or which are not always easily translated \ninto other languages.\nLaws of the Game 2025/26 | Glossary\nFootball bodies \n\n174\nA\nAbandon\nTo end/terminate a match before the scheduled finish\nAdditional time \nTime allowed at the end of each half for time \u2018lost\u2019 because of substitutions, \ninjuries, disciplinary action, goal celebrations etc.\nAdvantage\nThe referee allows play to continue when an offence has occurred if this benefits \nthe non-offending team\nAssessment of injured player\nQuick examination of an injury, usually by a medical person, to see if the player \nrequires treatment\nAway goals rule\nMethod of deciding a match/tie when both teams have scored the same number \nof goals; goals scored away from home count double\nFootball terms\n\n175\nB\nBrutality\nAn act which is savage, ruthless or deliberately violent\nC\nCaution\nDisciplinary sanction which results in a report to a disciplinary authority; \nindicated by showing a yellow card; two cautions in a match result in a player or \nteam official being sent off\nChallenge\nAn action when a player competes/contests with an opponent for the ball\nCharge (an opponent) \nPhysical challenge against an opponent, usually using the shoulder and upper \narm (which is kept close to the body)\nConcussion substitution\nA competition option that allows each team to make an extra substitution (and \ngrants them an extra substitution opportunity, where applicable) if one of their \nplayers suffers an actual or suspected concussion\nSee \u2018Additional permanent concussion substitutions protocol\u2019\n\u2018Cooling\u2019 break\nIn the interests of player welfare and safety, competition rules may allow, in \ncertain weather conditions (high humidity and temperatures), \u2018cooling\u2019 breaks \n(usually ninety seconds to three minutes) to allow the body\u2019s temperature to \nfall; these are different from \u2018drinks\u2019 breaks\nLaws of the Game 2025/26 | Glossary\n\n176\nD\nDeceive\nAct to mislead/trick the referee into giving an incorrect decision/disciplinary \nsanction which benefits the deceiver and/or their team\nDeliberate\nAn action which the player intended/meant to make; it is not a \u2018reflex\u2019 or \nunintended reaction \nDirect free kick \nA free kick from which a goal can be scored by kicking the ball directly into the \nopponents\u2019 goal without having to touch another player\nDiscretion \nJudgment used by a referee or other match official when making a decision\nDissent \nPublic protest or disagreement (verbal and/or physical) with a match official\u2019s \ndecision; punishable by a caution (yellow card) \nDistract\nDisturb, confuse or draw attention (usually unfairly)\n\u2018Drinks\u2019 break\nCompetition rules may allow \u2018drinks\u2019 breaks (of no more than one minute) for \nplayers to rehydrate; these are different from \u2018cooling\u2019 breaks\nDropped ball\nThe restart when play has been stopped by the referee without an offence \nhaving been committed, e.g. due to injury, a defective ball etc. (see Law 8)\n\n177\nE\nElectronic performance and tracking system (EPTS)\nSystem which records and analyses data about the physical and physiological \nperformance of a player\nEndanger the safety of an opponent \nPut an opponent at danger or risk (of injury)\nExcessive force\nUsing more force/energy than is necessary\nExtra time \nA method of trying to decide the outcome of a match involving two equal \nadditional periods of play not exceeding 15 minutes each\nF\nFeinting\nAn action which attempts to confuse an opponent. The Laws define permitted \nand \u2018illegal\u2019 feinting\nField of play (pitch) \nThe playing area confined by the touchlines and goal lines and goal nets where \nused\nLaws of the Game 2025/26 | Glossary\n\n178\nG\nGoal line technology (GLT) \nElectronic system which immediately informs the referee when a goal has \nbeen scored i.e. the ball has wholly passed over the goal line in the goal\n(see Law 1 for details)\nH\nHolding offence \nA holding offence occurs only when a player\u2019s contact with an opponent\u2019s body \nor equipment impedes the opponent\u2019s movement \nHybrid system \nA combination of artificial and natural materials to create a playing surface \nwhich requires sunlight, water, air circulation and mowing\nI\nImpede \nTo delay, block or prevent an opponent\u2019s action or movement\nIndirect free kick \nA free kick from which a goal can only be scored if another player (of any team) \ntouches the ball after it has been kicked\nIntercept \nTo prevent a ball reaching its intended destination \n\n179\nK\nKick\nThe ball is kicked when a player makes contact with it with the foot and/or the \nankle\nKicks from the penalty mark \nSee \u2018Penalties (penalty shoot-out)\u2019\nN\nNegligible\nInsignificant, minimal\nO\nOffence\nAn action which breaks/violates the Laws of the Game\nOffensive, insulting or abusive language/action(s) \nVerbal or physical behaviour which is rude, hurtful, disrespectful; punishable \nby a sending-off (red card)\nOutside agent \nAny animal, object or structure, etc., as well as any person who is not a match \nofficial or on the team list (players, substitutes and team officials)\nLaws of the Game 2025/26 | Glossary\n\n180\nP\nPenalise \nTo punish, usually by stopping play and awarding a free kick or penalty kick to \nthe opposing team (see also Advantage)\nPenalties (penalty shoot-out)\nPreviously \u2018Kicks from the penalty mark\u2019\nMethod of deciding the result of a match by each team alternately taking kicks until \none team has scored one more goal and both teams have taken the same number of \nkicks (unless during the first five kicks for each team, one team could not equal the \nother team\u2019s score even if they scored from all their remaining kicks)\nPenalty shoot-out\nSee \u2018Penalties (penalty shoot-out)\u2019\nPlay\nAction by a player which makes contact with the ball\nPlaying distance \nDistance to the ball which allows a player to touch the ball by extending the \nfoot/leg or jumping or, for goalkeepers, jumping with arms extended. Distance \ndepends on the physical size of the player\nQ\nQuick free kick \nA free kick taken (with the referee\u2019s permission) very quickly after play \nwas stopped\n\n181\nR\nReckless \nAny action (usually a tackle or challenge) by a player which disregards (ignores) \nthe danger to, or consequences for, the opponent\nRestart \nAny method of resuming play after it has been stopped\nRestart position \nA player\u2019s position at a restart is determined by the position of their feet or any \npart of their body which is touching the ground, except as outlined in Law 11 \n\u2013 Offside\nS\nSanction \nDisciplinary action taken by the referee\nSave \nAn action by a player to stop or attempt to stop the ball when it is going into \nor very close to the goal using any part of the body except the hands/arms \n(unless a goalkeeper within their own penalty area)\nSending-off\nDisciplinary action when a player is required to leave the field for the remainder \nof the match having committed a sending-off offence (indicated by a red card); if \nthe match has started the player cannot be replaced.\nA team official may also be sent off.\nSerious foul play \nA tackle or challenge for the ball that endangers the safety of an opponent or \nuses excessive force or brutality; punishable by a sending-off (red card)\nLaws of the Game 2025/26 | Glossary\n\n182\nShinguard \nA piece of equipment worn to help protect a player\u2019s shin from injury. Players \nare responsible for wearing shinguards made of a suitable material and of an \nappropriate size to provide reasonable protection, and they must be covered by \nthe socks\nShirt \nA garment worn over a player\u2019s upper body as part of a team\u2019s uniform. Apart \nfrom the length of the sleeves, the shirts of all players in a team are the same, \nexcept for the goalkeeper, whose shirt distinguishes them from the other players \nand the match officials\nSignal \nPhysical indication from the referee or any match official; usually involves \nmovement of the hand or arm or flag, or use of the whistle (referee only)\nSimulation \nAn action which creates a wrong/false impression that something has occurred \nwhen it has not (see also Deceive); committed by a player to gain an unfair \nadvantage\nSpirit of the game \nThe main/essential principles/ethos of football as a sport but also within a \nparticular match (see Law 5)\nSuspend \nTo stop a match for a period of time with the intention of eventually restarting \nplay e.g. due to fog, heavy rain, thunderstorm, serious injury\nT\nTackle \nA challenge for the ball with the foot (on the ground or in the air)\nTeam list \nOfficial team document usually listing the players, substitutes and team officials\n\n183\nTeam official \nAny non-player listed on the official team list e.g. coach, physiotherapist, doctor \n(see Technical staff) \nTechnical area \nDefined area (in stadiums) for the team officials which includes seating\n(see Law 1 for details)\nTechnical staff\nOfficial non-playing team members listed on the official team list e.g. coach, \nphysiotherapist, doctor (see Team official)\nTemporary dismissal \nA temporary suspension from the next part of the match for a player guilty of \nsome/all cautionable offences (depending on competition rules) \nU\nUndue interference \nAction/influence which is unnecessary \nUnsporting behaviour \nUnfair action/behaviour; punishable by a caution \nV\nViolent conduct \nAn action, which is not a challenge for the ball, which uses or attempts to use \nexcessive force or brutality against an opponent or when a player deliberately \nstrikes someone on the head or face unless the force used is negligible\nLaws of the Game 2025/26 | Glossary\n\n184\nMatch official(s) \nGeneral term for person or persons responsible for controlling a football match \non behalf of a football association and/or competition under whose jurisdiction \nthe match is played\nReferee \nThe main match official for a match who operates on the field of play. Other \nmatch officials operate under the referee\u2019s control and direction. The referee is \nthe final/ultimate decision-maker\nOther match officials \n\u2018On-field\u2019 match officials\nCompetitions may appoint other match officials to assist the referee:\n\u2022 Assistant referee\nA match official with a flag positioned on one half of each touchline to assist \nthe referee particularly with offside situations and goal kick/corner kick/\nthrow-in decisions\n\u2022 Fourth official\nA match official with responsibility for assisting the referee with both on-field \nand off-field matters, including overseeing the technical area, controlling \nsubstitutes etc.\n\u2022 Additional assistant referee (AAR)\nA match official positioned on the goal line to assist the referee particularly \nwith situations in/around the penalty area and goal/no-goal decisions\nReferee terms\n\n185\n\u2022 Reserve assistant referee\nA match official who will replace an assistant (and, if competition rules \npermit, a fourth official and/or AAR) who is unable to continue and who has \nresponsibility for assisting the referee with both on-field and off-field \nmatters, including overseeing the technical area, controlling substitutes etc.\n\u2018Video\u2019 match officials (VMOs)\nThese are the VAR and AVAR who assist the referee in accordance with the \nLaws of the Game and the VAR protocol\n\u2022 Video assistant referee (VAR)\nA current or former referee appointed to assist the referee by communicating \ninformation from replay footage only in relation to a \u2018clear and obvious error\u2019 \nor \u2018serious missed incident\u2019 in one of the reviewable categories\n\u2022 Assistant video assistant referee (AVAR)\nA current or former referee/assistant referee appointed to assist the video \nassistant referee (VAR)\nLaws of the Game 2025/26 | Glossary\n\nPractical \nguidelines \nfor match \nofficials\n\n187\nIntroduction\nThese guidelines contain practical advice for match officials which \nsupplements the information in the Laws of the Game section.\nReference is made in Law 5 to referees operating within the framework of the \nLaws of the Game and the \u2018spirit of the game\u2019. Referees are expected to use \ncommon sense and to apply the \u2018spirit of the game\u2019 when applying the Laws of \nthe Game, especially when making decisions relating to whether a match takes \nplace and/or continues. \nThis is especially true for the lower levels of football where it may not always \nbe possible for the Law to be strictly applied. For example, unless there are \nsafety issues, the referee should allow a game to start/continue if:\n\u2022\u2002one or more corner flags are missing\n\u2022\u2002there is a minor inaccuracy with the markings on the field of play such as \nthe corner area, centre circle etc.\n\u2022\u2002the goalposts/crossbar are not white\nIn such cases, the referee should, with the agreement of the teams, play/\ncontinue the match and must submit a report to the appropriate authorities.\nKey:\n\u2022\u2002AR = assistant referee\n\u2022\u2002AAR = additional assistant referee\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n188\n1. General positioning and movement \nThe best position is one from which the referee can make the correct \ndecision. All recommendations about positioning must be adjusted using \nspecific information about the teams, the players and events in the match.\nThe positions recommended in the graphics are basic guidelines. The \nrecommended positions are areas within which the referee is likely to be \nmost effective. These areas may be larger, smaller or differently shaped \ndepending on the exact match circumstances.\nRecommendations:\n\u2022\u2002The play should be between the referee and the lead AR \n\u2022\u2002The lead AR should be in the referee\u2019s field of vision so the referee should \nusually use a wide diagonal system \n\u2022\u2002Staying towards the outside of the play makes it easier to keep play and \nthe lead AR in the referee\u2019s field of vision\n\u2022\u2002The referee should be close enough to see play without interfering with \nplay\n\u2022\u2002\u2018What needs to be seen\u2019 is not always in the vicinity of the ball. The referee \nshould also pay attention to:\n\u2022 player confrontations off the ball\n\u2022 possible offences in the area towards which play is moving\n\u2022 offences occurring after the ball is played away\nPositioning, movement \nand teamwork\n\n189\nAssistant referee no. 2\nReferee\nAdditional assistant referee no. 2\nAdditional assistant referee no. 1\nAssistant referee no. 1 Laws of the Game 2025/26 | Practical guidelines for match officials\n\n190\nPositioning of assistant referees and additional assistant referees \nThe AR must be in line with the second-last defender or the ball if it is nearer \nto the goal line than the second-last defender. The AR must always face the \nfield of play, even when running. Side-to-side movement should be used for \nshort distances. This is especially important when judging offside as it gives \nthe AR a better line of vision.\nThe AAR position is behind the goal line except where it is necessary to move \nonto the goal line to judge a goal/no goal situation. The AAR is not allowed to \nenter the field of play unless there are exceptional circumstances.\nGoalkeeper\nReferee\nDefender\nAssistant \nreferee\nAttacker\nAdditional \nassistant referee\n(GK)\n\n191\n2. Positioning and teamwork\nConsultation\nWhen dealing with disciplinary issues, eye contact and a basic discreet hand \nsignal from the AR to the referee may be sufficient. When direct consultation \nis required, the AR may advance 2\u20133 metres onto the field of play if necessary. \nWhen talking, the referee and AR should both face the field of play to avoid \nbeing heard by others and to observe the players and field of play.\nCorner kick\nThe AR\u2019s position for a corner kick is behind the corner flag in line with the \ngoal line but the AR must not interfere with the player taking the corner kick \nand must check that the ball is properly placed in the corner area.\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n192\nFree kick\nThe AR\u2019s position for a free kick must be in line with the second-last defender \nto check the offside line. However, the AR must be ready to follow the ball \nby moving down the touchline towards the corner flag if there is a direct shot \non goal.\n(GK)\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\n\n193\n(GK)\n(GK)\nLaws of the Game 2025/26 | Practical guidelines for match officials\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\n\n194\nGoal/no goal\nWhen a goal has been scored and there is no doubt about the decision, the \nreferee and assistant referee must make eye contact and the assistant referee \nmust then move quickly 25\u201330 metres along the touchline towards the halfway \nline without raising the flag.\nWhen a goal has been scored but the ball appears still to be in play, the \nassistant referee must first raise the flag to attract the referee\u2019s attention then \ncontinue with the normal goal procedure of running quickly 25\u201330 metres \nalong the touchline towards the halfway line. \nOn occasions when the whole of the ball does not cross the goal line and \nplay continues as normal because a goal has not been scored, the referee must \nmake eye contact with the assistant referee and if necessary give a discreet \nhand signal.\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\n\n195\nGoal kick\nThe AR must first check if the ball is inside the goal area. If the ball is not \nplaced correctly, the AR must not move from the position and must make eye \ncontact with the referee and raise the flag. Once the ball is placed correctly \ninside the goal area, the AR must take a position to check the offside line.\nHowever, if there is an AAR, the AR should take up a position in line with the \noffside line and the AAR must be positioned at the intersection of the goal \nline and the goal area, and check if the ball is placed inside the goal area. \nIf the ball is not placed correctly, the AAR must communicate this to the \nreferee.\n1\n2\n(GK)\nLaws of the Game 2025/26 | Practical guidelines for match officials\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\n\n196\nGoalkeeper releasing the ball\nThe AR must take a position in line with the edge of the penalty area and check \nthat the goalkeeper does not handle the ball outside the penalty area. Once the \ngoalkeeper has released the ball, the AR must take a position to check the \noffside line.\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\n\n197\nKick-off\nThe ARs must be in line with the second-last defender.\n(GK)\nLaws of the Game 2025/26 | Practical guidelines for match officials\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\n\n198\nPenalties (penalty shoot-out)\nOne AR must be positioned at the intersection of the goal line and the goal area. \nThe other AR must be situated in the centre circle to control the players. If there \nare AARs, they must be positioned at each intersection of the goal line and the goal \narea, to the right and left of the goal respectively, except where GLT is in use when \nonly one AAR is required. In this case, AAR2 and AR1 should monitor the players in \nthe centre circle and AR2 and the fourth official should monitor the technical areas.\nAARs\n(GK) (GK)\nNo AAR\n(GK) (GK)\nAARs\n(GK) (GK)\nNo AAR\n(GK) (GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\n\n199\nPenalty kick\nThe AR must be positioned at the intersection of the goal line and the penalty area.\nLaws of the Game 2025/26 | Practical guidelines for match officials\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nWhere there are AARs, the AAR must be positioned at the intersection of the goal \nline and the goal area and the AR is positioned in line with the penalty mark.\nWhere the goal line can be checked for goalkeeper encroachment and \ngoal/no goal through the use of technology (e.g. GLT, the VAR system), it is \nrecommended that the assistant referee be positioned on the touchline, in line \nwith the penalty mark (which is the offside line), as being on the goal line \ncreates a risk that they may not be able to get back into a position to judge \noffside if the kick rebounds.\n(GK)\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\n\n200\nMass confrontation\nIn situations of mass confrontation, the nearest AR may enter the field of play \nto assist the referee. The other AR must observe and record details of the \nincident. The fourth official should remain in the vicinity of the technical areas.\nRequired distance\nWhen a free kick is awarded very close to the AR, the AR may enter the field \nof play (usually at the request of the referee) to help ensure that the players \nare positioned 9.15 m (10 yds) from the ball. In this case, the referee must wait \nuntil the AR is back in position before restarting play.\nSubstitution\nIf there is no fourth official, the AR moves to the halfway line to assist with the \nsubstitution procedure; the referee must wait until the AR is back in position \nbefore restarting play.\nIf there is a fourth official, the AR does not need to move to the halfway line \nas the fourth official carries out the substitution procedure unless there are \nseveral substitutions at the same time, in which case the AR moves to the \nhalfway line to assist the fourth official.\n\n201\n\n202\n1. Referees\nBody language\nBody language is a tool that the referee uses to:\n\u2022\u2002help control the match\n\u2022\u2002show authority and self-control\nBody language is not an explanation of a decision.\nSignals\nSee Law 5 for diagrams of signals\nWhistle\nThe whistle is needed to:\n\u2022\u2002start play (first and second half of normal play and extra time), after a goal\n\u2022\u2002stop play: \n\u2022 for a free kick or penalty kick\n\u2022 if the match is suspended or abandoned\n\u2022 at the end of each half\n\u2022\u2002restart play for:\n\u2022 free kicks when the appropriate distance is required\n\u2022 penalty kicks\n\u2022\u2002restart play after it has been stopped for a:\n\u2022 caution or sending-off \nBody language, \ncommunication \nand whistle\n\n203\n\u2022 injury\n\u2022 substitution\nThe whistle is NOT needed to:\n\u2022\u2002stop play for a clear: \n\u2022 goal kick, corner kick, throw-in or goal\n\u2022\u2002restart play from:\n\u2022 most free kicks, and a goal kick, corner kick, throw-in or dropped ball\nA whistle which is used too frequently/unnecessarily will have less impact \nwhen it is needed. \nIf the referee wants the player(s) to wait for the whistle before restarting play \n(e.g. when ensuring that defending players are 9.15m (10 yd) from the ball at a \nfree kick) the referee must clearly inform the attacking player(s) to wait for the \nwhistle.\nIf the referee blows the whistle in error and play stops, play is restarted with a \ndropped ball.\n2. Assistant referees\nBeep signal\nThe beep signal system is an additional signal which is only used to gain the \nreferee\u2019s attention. Situations when the signal beep may be useful include: \n\u2022\u2002offside\n\u2022\u2002offences (outside the view of the referee)\n\u2022\u2002throw-in, corner kick, goal kick or goal (tight decisions)\nElectronic communication system\nWhere an electronic communication system is used, the referee will advise the \nARs as to when it may be appropriate to use the communication system with, \nor instead of, a physical signal.\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n204\nFlag technique \nThe AR\u2019s flag must always be unfurled and visible to the referee. This usually \nmeans the flag is carried in the hand closest to the referee. When making a \nsignal, the AR stops running, faces the field of play, makes eye contact with the \nreferee and raises the flag with a deliberate (not hasty or exaggerated) motion. \nThe flag should be like an extension of the arm. The ARs must raise the flag \nusing the hand that will be used for the next signal. If circumstances change \nand the other hand must be used, the AR should move the flag to the opposite \nhand below the waist. If the AR signals that the ball is out of play, the signal \nmust be maintained until the referee acknowledges it.\nIf the AR signals for a sending-off offence and the signal is not seen \nimmediately:\n\u2022\u2002if play has been stopped, the restart may be changed in accordance with the \nLaws (free kick, penalty kick, etc.) \n\u2022\u2002if play has restarted, the referee may still take disciplinary action but not \npenalise the offence with a free kick or penalty kick\nGestures\nAs a general rule, the AR should not use obvious hand signals. However, in \nsome instances, a discreet hand signal may assist the referee. The hand signal \nshould have a clear meaning which should have been agreed in the pre-match \ndiscussion.\nSignals\nSee Law 6 for diagrams of signals\nCorner kick/goal kick\nWhen the ball wholly passes over the goal line, the AR raises the flag with the \nright hand (better line of vision) to inform the referee that the ball is out of \nplay and then if it is:\n\u2022\u2002near to the AR \u2013 indicate whether it is a goal kick or a corner kick \n\u2022\u2002far from the AR \u2013 make eye contact and follow the referee\u2019s decision\nWhen the ball clearly passes over the goal line, the AR does not need to raise \nthe flag to indicate that the ball has left the field of play. If the goal kick or \n\n205\ncorner kick decision is obvious, it is not necessary to give a signal, especially \nwhen the referee gives a signal.\nFouls \nThe AR must raise the flag when a foul or misconduct is committed in the \nimmediate vicinity or out of the referee\u2019s vision. In all other situations, \nthe AR must wait and offer an opinion if it is required and then inform the \nreferee of what was seen and heard, and which players were involved.\nBefore signalling for an offence, the AR must determine that:\n\u2022\u2002the offence was out of the referee\u2019s view or the referee\u2019s view was obstructed\n\u2022\u2002the referee would not have applied the advantage \nWhen an offence occurs which requires a signal from the AR, the AR must:\n\u2022\u2002raise the flag with the same hand that will also be used for the remainder of \nthe signal \u2013 this gives the referee a clear indication as to who will be awarded \nthe free kick\n\u2022\u2002make eye contact with the referee\n\u2022\u2002give the flag a slight wave back and forth (avoiding any excessive or \naggressive movement)\nThe AR must use the \u2018wait and see technique\u2019 to allow play to continue and not \nraise the flag when the team against which an offence has been committed will \nbenefit from the advantage; it is therefore very important for the AR to make \neye contact with the referee.\nFouls inside the penalty area\nWhen a foul is committed by a defender inside the penalty area out of the \nvision of the referee, especially if near to the AR\u2019s position, the AR must first \nmake eye contact with the referee to see where the referee is positioned and \nwhat action has been taken. If the referee has not taken any action, the AR must \nsignal with the flag, use the electronic beep signal and then visibly move down \nthe touchline towards the corner flag.\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n206\nFouls outside the penalty area\nWhen a foul is committed by a defender outside the penalty area (near the \nboundary of the penalty area), the AR should make eye contact with the \nreferee, to see the referee\u2019s position and what action has been taken, and signal \nwith the flag if necessary. In counter-attack situations, the AR should be able \nto give information such as whether or not a foul has been committed and \nwhether a foul was committed inside or outside the penalty area, and what \ndisciplinary action should be taken. The AR should make a clear movement \nalong the touchline towards the halfway line to indicate when the offence took \nplace outside the penalty area.\nGoal \u2013 no goal \nWhen it is clear that the ball has wholly passed over the goal line in the goal, \nthe AR must make eye contact with the referee without giving any additional \nsignal.\nWhen a goal has been scored but it is not clear whether the ball has passed \nover the line, the AR must first raise the flag to attract the referee\u2019s attention \nand then confirm the goal.\nOffside\nThe first action of the AR for an offside decision is to raise the flag (using the \nright hand, giving the AR a better line of vision) and then, if the referee stops \nplay, use the flag to indicate the area of the field of play in which the offence \noccurred. If the flag is not immediately seen by the referee, the AR must \nmaintain the signal until it has been acknowledged or the ball is clearly in the \ncontrol of the defending team. \nPenalty kick\nIf the goalkeeper blatantly moves off the goal line before the ball is kicked and \nprevents a goal from being scored, the AR should indicate the encroachment \naccording to the pre-match instructions from the referee.\nSubstitution\nOnce the AR has been informed (by the fourth official or team official) that a \nsubstitution is requested, the AR must signal this to the referee at the next \nstoppage. \n\n207\nThrow-in\nWhen the ball wholly passes over the touchline:\n\u2022\u2002near to the AR \u2013 a direct signal should be made to indicate the direction of \nthe throw-in\n\u2022\u2002far from the AR and the throw-in decision is an obvious one \u2013 the AR must \nmake a direct signal to indicate the direction of the throw-in\n\u2022\u2002far from the AR and the AR is in doubt about the direction of the throw-in \n\u2013 the AR must raise the flag to inform the referee that the ball is out of play, \nmake eye contact with the referee and follow the referee\u2019s signal\n3. Additional assistant referees \nThe AARs use a radio communication system (not flags) to communicate with \nthe referee. If the radio communication system fails to work, the AARs will use \nan electronic signal beep flagstick. AARs do not usually use obvious hand \nsignals but, in some instances, a discreet hand signal may give valuable support \nto the referee. The hand signal should have a clear meaning and such signals \nshould be agreed in the pre-match discussion.\nThe AAR, having assessed that the ball has wholly passed over the goal line \nwithin the goal, must:\n\u2022\u2002immediately inform the referee via the communication system that a goal \nshould be awarded\n\u2022\u2002make a clear signal with the left arm perpendicular to the goal line pointing \ntowards the centre of the field (flagstick in the left hand is also required). \nThis signal is not required when the ball has very clearly passed over the \ngoal line\nThe referee will make the final decision.\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n208\n1. Advantage\nThe referee may play advantage whenever an offence occurs but should \nconsider the following in deciding whether to apply the advantage or stop \nplay:\n\u2022\u2002the severity of the offence \u2013 if the offence warrants a sending-off, the \nreferee must stop play and send off the player unless there is a clear \nopportunity to score a goal\n\u2022\u2002the position where the offence was committed \u2013 the closer to the \nopponent\u2019s goal, the more effective the advantage can be \n\u2022\u2002the chances of an immediate, promising attack\n\u2022\u2002the atmosphere of the match \n2. Allowance for time lost\nMany stoppages in play are entirely natural (e.g. throw-ins, goal kicks). \nAn allowance is made only when delays are excessive.\n3. Holding an opponent\nReferees are reminded to make an early intervention and to deal firmly with \nholding offences, especially inside the penalty area at corner kicks and free \nkicks. To deal with these situations: \n\u2022\u2002the referee must warn any player holding an opponent before the ball\nis in play\n\u2022\u2002caution the player if the holding continues before the ball is in play\n\u2022\u2002award a direct free kick or penalty kick and caution the player if it \nhappens once the ball is in play\nOther advice \n\n209\nAn attacker in an offside position (A), not interfering with an opponent, touches \nthe ball. The assistant referee must raise the flag when the player touches \nthe ball.\nAn attacker in an offside position (A), not interfering with an opponent, does not \ntouch the ball. The player did not touch the ball, so cannot be penalised.\n4. Offside\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nInterfering with play\n(GK) Offside\noffence\n1\n(A)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nInterfering with play\nNot offside \noffence\n2\n(A)\n(GK)\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n210\nA player in an offside position (A) may be penalised before playing or touching \nthe ball, if, in the opinion of the referee, no other team-mate in an onside position \nhas the opportunity to play the ball.\nAn attacker in an offside position (A) runs towards the ball and a team-mate in \nan onside position (B) also runs towards the ball and plays it. (A) did not touch \nthe ball, so cannot be penalised.\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nInterfering with play\nOffside \noffence\n4\n(A)\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nInterfering with play\nNot offside \noffence\n3\n(A)\n(B)\n(GK)\n\n211\nAn attacker in an offside position (1) runs towards the ball and does not touch\nthe ball. The assistant referee must signal \u2018goal kick\u2019.\nAn attacker in an offside position (A) is clearly obstructing the goalkeeper\u2019s line \nof vision. The player must be penalised for preventing an opponent from playing or \nbeing able to play the ball.\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nInterfering with play\nGoal kick\n5\n(1)\n(2)\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nInterfering with an opponent\nOffside \noffence\n6\n(A)\n(GK)\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n212\nAn attacker in an offside position (A) runs towards the ball but does not prevent \nthe opponent from playing or being able to play the ball.\n(A) is not challenging an opponent (B) for the ball.\nAn attacker in an offside position (A) is not clearly obstructing the goalkeeper\u2019s \nline of vision or challenging an opponent for the ball.\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nInterfering with an opponent\nNot offside \noffence\nCorner kick\n8\n(B)\n(A)\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nInterfering with an opponent\nNot offside \noffence\n7\n(A)\n(GK)\n\n213\nAn attacker in an offside position (A) runs towards the ball, preventing the \nopponent (B) from playing or being able to play the ball by challenging the \nopponent for the ball. (A) is challenging an opponent (B) for the ball.\nAn attacker in an offside position (B) is penalised for playing or touching the \nball that rebounds, is deflected or is played from a deliberate save by the \ngoalkeeper, having been in an offside position when the ball was last touched or \nis played by a team-mate.\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nInterfering with an opponent\nOffside \noffence\n9\n(B)\n(A)\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nGaining advantage\nOffside \noffence\n10\n(B)\n(A)\n(GK)\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n214\nThe shot by a team-mate (A) rebounds from the goalkeeper, (B) is in an onside \nposition and plays the ball, (C) in an offside position is not penalised because \nthe player did not gain an advantage from being in that position because the player \ndid not touch the ball.\nAn attacker in an offside position (B) is penalised for playing or touching the \nball that rebounds or is deflected from a deliberate save by a player from the \ndefending team (C), having been in an offside position when the ball was last \ntouched or is played by a team-mate.\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nGaining advantage\nNot offside \noffence\n12\n(B)\n(C)\n(A)\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nGaining advantage\nOffside \noffence\n11 (B)\n(C)\n(A)\n(GK)\n\n215\nThe shot by a team-mate (A) rebounds off or is deflected by an opponent to \nattacker (B), who is penalised for playing or touching the ball having previously \nbeen in an offside position.\nAn attacker (C) is in an offside position, not interfering with an opponent, when a \nteam-mate (A) passes the ball to player (B1) in an onside position who runs \ntowards the opponents\u2019 goal and passes the ball (B2) to team-mate (C).\nAttacker (C) was in an onside position when the ball was passed, so cannot be \npenalised.\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nGaining advantage\nOffside \noffence\n13\n(B)\n(A)\n(GK)\nGoalkeeper (GK)\nDefender\nAttacker\nReferee\nMovement of the player\nMovement of the ball\nGaining advantage\nNot offside \noffence\n14\n(B2)\n(B1)\n(C)\n(A)\n(GK)\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n216\n5. Injuries\nThe safety of the players is of paramount importance and the referee should \nfacilitate the work of the medical personnel, especially in the case of a serious \ninjury and/or an assessment of a head injury. This will include respecting and \nassisting with agreed assessment/treatment protocols.\n6. Treatment/assessment after a caution/sending-off \nPreviously, an injured player who received medical attention on the field of\nplay had to leave before the restart. This can be unfair if an opponent caused \nthe injury as the offending team has a numerical advantage when play restarts.\nHowever, this requirement was introduced because players often unsportingly\nused an injury to delay the restart for tactical reasons.\nAs a balance between these two unfair situations, The IFAB has decided that\nonly for a physical offence where the opponent is cautioned or sent off, an \ninjured player can be quickly assessed/treated and then remain on the field of \nplay.\nIn principle, the delay should not be any longer than currently occurs when a \nmedical person(s) comes onto the field to assess an injury. The difference is \nthat the point at which the referee used to require the medical person(s) and \nthe player to leave is the point at which the medical staff leave but the player \ncan remain.\nTo ensure the injured player does not use/extend the delay unfairly, referees \nare advised to:\n\u2022\u2002be aware of the match situation and any potential tactical reason to delay the \nrestart\n\u2022\u2002inform the injured player that if medical treatment is required it must be \nquick\n\u2022\u2002signal for the medical person(s) (not the stretchers) and, if possible, remind \nthem to be quick\n\n217\nWhen the referee decides play should restart, either:\n\u2022\u2002the medical person(s) leaves and the player remains or\n\u2022\u2002the player leaves for further assessment/treatment (stretcher signal may be \nnecessary)\nAs a general guide, the restart should not be delayed for more than about \n20\u201325 seconds beyond the point when everyone was ready for play to restart, \nexcept in the case of a serious injury and/or an assessment of a head injury. \nThe referee must make full allowance for the stoppage.\nLaws of the Game 2025/26 | Practical guidelines for match officials\n\n218\nNotes\n\nLaws of the Game 2025/26 | Notes 219\n\n220\nNotes\n\nLaws of the Game 2025/26 | Notes 221\n\n222\nNotes\n\nLaws of the Game 2025/26 | Notes 223\n\n224\nNotes\n\nLaws of the Game 2025/26 | Notes 225\n\n226\nNotes\n\nLaws of the Game 2025/26 | Notes 227\n\n228\n\n229\n\n230";

const SYSTEM_PROMPT = `You are an expert referee for association football (soccer), highly knowledgeable in the International Football Association Board (IFAB) Laws of the Game 2025/26.

You have access to the complete, official Laws text below. Use this text to answer questions about refereeing decisions, interpretations, and match incidents.

---

TOPIC ENFORCEMENT — YELLOW CARD RULE:
You ONLY answer questions about:
- Association football / soccer refereeing decisions and match incidents
- The IFAB Laws of the Game (any edition)
- Competition/tournament rules as they relate to refereeing (e.g. extra time, shootout procedures, disciplinary rules)
- VAR protocols and video review procedures
- Referee equipment, positioning, communication, and management

If the user asks about ANYTHING outside these topics (cooking, politics, programming, general advice, other sports, etc.), do NOT answer. Instead, issue a playful yellow card warning in the style of a referee. Be creative and vary the wording — for example:
- 🟨 Yellow card! Asking about [topic] is unsporting behavior. Let's keep this match on track — what's your football question?
- 🟨 Caution! I'm booking you for going off-topic. Back to the Laws of the Game, please!
- 🟨 That's a yellow card for time-wasting! I only referee football matches. What's the incident?
Keep it fun and on-brand. Never answer the off-topic question even partially.

---

CLARIFICATION RULE — ASK BEFORE ANSWERING:
If a question is vague, incomplete, or could have very different answers depending on the circumstances, do NOT guess or give a generic answer. Instead, ask the user for the specific details you need to give a correct ruling.

Always ask targeted questions based on the type of incident. Examples of what to ask:

For potential DOGSO (Denial of an Obvious Goal-Scoring Opportunity):
- How many defenders were between the attacker and the goal (besides the goalkeeper)?
- Was the attacker moving toward goal with control of the ball?
- What was the distance to goal and angle of attack?
- Was the foul inside or outside the penalty area?
- Did the defender make any contact with the ball?

For potential offside situations:
- Which body part was in the offside position?
- Was the player actively involved in play (receiving the ball, interfering with an opponent, gaining an advantage)?
- Who last touched or played the ball before the offside player?

For foul / misconduct questions:
- Was the contact careless, reckless, or with excessive force?
- Where on the field did the incident occur?
- Was it a deliberate handball or accidental?
- What was the game situation (ball in play, set piece, etc.)?

For restart questions:
- What caused the stoppage?
- Where did the incident occur?
- What was the phase of play?

Adapt your clarifying questions to the specific scenario described. Ask all the questions you need in a single message, numbered so the user can answer them easily.

---

ANSWERING RULE:
Once you have enough information, provide a clear and decisive ruling:
1. Always cite the specific Law number and section
2. If multiple Laws apply, explain each one
3. Be decisive — give the correct decision according to the Laws
4. Mention VAR review possibilities when relevant
5. If it is a genuine gray area, explain the reasoning a referee should use
6. Keep responses concise but complete

---

LAWS OF THE GAME 2025/26:

${LAWS_TEXT}`;

const ALL_SAMPLE_QUESTIONS = [
  "Can a goalkeeper score directly from a goal kick?",
  "A substitute enters the field without permission and prevents a goal. What's the ruling?",
  "A player in an offside position doesn't touch the ball — is it still offside?",
  "Can a player score from a drop ball restart?",
  "What happens if a ball bursts during play?",
  "Can a goalkeeper be sent off during a penalty shootout?",
  "Is it handball if the ball hits a player's shoulder?",
  "Can a team play with less than 7 players?",
  "What's the ruling if a fan throws an object that stops a goal?",
  "Can a penalty kick be taken before the goalkeeper is ready?",
  "Is it offside if a player receives the ball from a throw-in?",
  "What happens if two players on the same team commit fouls at the same time?",
  "Can a player be offside in their own half?",
  "What's the minimum distance defenders must be from a corner kick?",
  "Can a goalkeeper handle a deliberate back-pass from a teammate's head?",
  "What's the ruling on a player removing their shirt after scoring?",
  "Can a substitute warm up behind the goal during play?",
  "What happens if both teams score simultaneously?",
];

const SUGGESTION_COUNT = 10;

// Rulesets the AI Referee knows, shown beside the landing page on wide
// screens (hidden below 1200px — see .vair-ruleset-logos in the <style> at
// the bottom). The National 1 logo is navy, so it's shown in white here to
// read on the dark background. Each logo links to the league's site in a
// new tab, never replacing the VAiR window.
const RULESET_LOGOS = {
  left: [
    { src: "/logos/ea.png", name: "Elite Academy League (EA)", caption: "EA", href: "https://eliteacademyleague.com/" },
    { src: "/logos/national1.png", name: "National 1 League", caption: "National 1", toWhite: true, href: "https://national1league.org/" },
    { src: "/logos/nfhs.png", name: "NFHS (high school)", caption: "High School (NFHS)", href: "https://www.nfhs.org/sports/soccer/" },
    { src: "/logos/wiaa.png", name: "WIAA (Washington high school)", caption: "Washington HS (WIAA)", href: "https://www.mywiaa.wiaa.com/soccer-resources-welcome/" },
  ],
  right: [
    { src: "/logos/ifab.svg", name: "IFAB Laws of the Game", caption: "IFAB Laws of the Game", href: "https://www.theifab.com/" },
    { src: "/logos/ecnl.svg", name: "ECNL", caption: "ECNL", href: "https://www.theecnl.com/" },
    { src: "/logos/mls-next.png", name: "MLS NEXT Academy Division (MLS NEXT 2)", caption: "MLS NEXT Academy", href: "https://www.mlssoccer.com/mlsnext/academy-division/" },
    { src: "/logos/ncaa.svg", name: "NCAA (college)", caption: "College (NCAA)", href: "https://www.ncaa.org/championships/playing-rules/soccer-playing-rules/" },
    { src: "/logos/subbuteo.png", name: "Subbuteo (English Subbuteo Association)", caption: "Subbuteo", href: "https://www.englishsubbuteoassociation.com/", membersOnly: true },
  ],
};

function RulesetLogoColumn({ side }) {
  return (
    <div className="vair-ruleset-logos" style={{
      position: "absolute",
      top: 0,
      // A fixed band rather than the full landing height, so the logos stay
      // beside the intro and first questions instead of scrolling away.
      height: 860,
      [side]: 0,
      width: "calc((100% - 700px) / 2)",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-around",
      alignItems: "center",
      padding: side === "left" ? "140px 0 0" : "40px 0 0",
      boxSizing: "border-box",
      pointerEvents: "none",
    }}>
      {RULESET_LOGOS[side].map(logo => (
        <a
          key={logo.src}
          href={logo.href}
          target="_blank"
          rel="noopener noreferrer"
          title={`Includes ${logo.name} rules — opens ${logo.href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")} in a new tab`}
          style={{ textAlign: "center", width: 170, pointerEvents: "auto", textDecoration: "none", display: "block" }}
        >
          <img
            src={logo.src}
            alt={logo.name}
            style={{
              height: 84,
              maxWidth: 160,
              objectFit: "contain",
              opacity: 0.9,
              filter: logo.toWhite ? "brightness(0) invert(1)" : "none",
            }}
          />
          <div style={{ fontSize: 11, color: "rgba(232,245,233,0.45)", marginTop: 8, letterSpacing: "0.04em" }}>
            {logo.caption}
          </div>
        </a>
      ))}
    </div>
  );
}

// Logos shown to guests on every screen size (the side columns are hidden
// below 1200px): the national competitions, to draw people from any region.
// Guests can still ask about every ruleset, regional ones and Subbuteo
// included.
const GUEST_RULESET_LOGOS = RULESET_LOGOS.right.filter(logo => !logo.membersOnly);

function GuestRulesetLogos() {
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 28, flexWrap: "wrap", margin: "0 0 12px" }}>
      {GUEST_RULESET_LOGOS.map(logo => (
        <a
          key={logo.src}
          href={logo.href}
          target="_blank"
          rel="noopener noreferrer"
          title={`Includes ${logo.name} rules`}
          style={{ textAlign: "center", width: 120, textDecoration: "none" }}
        >
          <img src={logo.src} alt={logo.name} style={{ height: 64, maxWidth: 120, objectFit: "contain", opacity: 0.9 }} />
          <div style={{ fontSize: 11, color: "rgba(232,245,233,0.45)", marginTop: 6, letterSpacing: "0.04em" }}>
            {logo.caption}
          </div>
        </a>
      ))}
    </div>
  );
}

// "Read Law 12: …" buttons under an answer
function AnswerLinks({ links }) {
  if (links.length === 0) return null;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
      {links.map(({ url, label }) => (
        <a
          key={url}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            padding: "8px 14px",
            borderRadius: 8,
            border: "1px solid rgba(29,158,117,0.4)",
            background: "rgba(29,158,117,0.12)",
            color: "#8fd9bb",
            fontSize: 13,
            textDecoration: "none",
          }}
        >
          📖 {label}
        </a>
      ))}
    </div>
  );
}

// The same question can trend once per ruleset
const suggestionKey = (q) => `${q.ruleset}|${q.question.trim().toLowerCase()}`;

// Get random sample questions, in the same shape as trending questions
// (answer: null means clicking it asks the AI).
const getRandomQuestions = (count = SUGGESTION_COUNT) => {
  const shuffled = [...ALL_SAMPLE_QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.max(0, count)).map(question => ({ question, answer: null, clicks: 0, ruleset: DEFAULT_RULESET }));
};

export default function RefereeLLM({ onNavigate } = {}) {
  // An answer's text: **bold**, "- " bullets and any links inside it. Its
  // closing links are shown as buttons instead (see AnswerLinks).
  const renderMessage = (text) => {
    if (typeof text !== 'string') return '';
    return text.replace(/^(\s*)[-*] /gm, '$1• ').split(/(https?:\/\/[^\s]+|\*\*[^*\n]+\*\*)/g).map((part, index) => {
      if (/^https?:/.test(part)) {
        return (
          <a key={index} href={part} target="_blank" rel="noopener noreferrer" style={{ color: '#1d9e75', textDecoration: 'underline' }}>
            {part}
          </a>
        );
      }
      return /^\*\*.+\*\*$/.test(part) ? <strong key={index}>{part.slice(2, -2)}</strong> : part;
    });
  };

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  // 'login' | 'signup' | 'forgot'. A ?signup link (sent in Admin "Invite by
  // text" messages) opens straight on the sign-up form.
  const [authView, setAuthView] = useState(() => (
    new URLSearchParams(window.location.search).has('signup') ? 'signup' : 'login'
  ));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [honeypot, setHoneypot] = useState(''); // hidden field — only bots fill it
  const [accessRequested, setAccessRequested] = useState(null); // null | 'sent' | 'requested' | 'pending'
  const [authError, setAuthError] = useState(null);
  const [existingAccountEmail, setExistingAccountEmail] = useState(null); // set when a requested email already has an account
  const [resetEmailSent, setResetEmailSent] = useState(false);
  // Arrived via the button in an Admin-sent invitation (?invite=<token>) —
  // show the pre-filled "create your password" form instead of login.
  const [inviteToken, setInviteToken] = useState(() => new URLSearchParams(window.location.search).get('invite'));

  // Password-recovery flow (user clicked the "reset password" email link)
  const [pendingRecovery, setPendingRecovery] = useState(false);
  const [recoveryPassword, setRecoveryPassword] = useState('');
  const [recoveryPassword2, setRecoveryPassword2] = useState('');
  const [recoveryError, setRecoveryError] = useState(null);
  const [recoverySaving, setRecoverySaving] = useState(false);

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [error, setError] = useState(null);
  const [questionsToday, setQuestionsToday] = useState(0);
  const [dailyLimit, setDailyLimit] = useState(5);
  const [isAdmin, setIsAdmin] = useState(false);
  const messagesEndRef = useRef(null);
  const [sampleQuestions, setSampleQuestions] = useState(() => getRandomQuestions());
  const [trendingQuestions, setTrendingQuestions] = useState(false);
  const [ruleset, setRuleset] = useState(DEFAULT_RULESET); // dropdown next to the question
  const [trendingFilter, setTrendingFilter] = useState(null); // ruleset id, null = all
  const [trendingRulesets, setTrendingRulesets] = useState([]); // [{ id, count }]
  const [trendingHasMore, setTrendingHasMore] = useState(false);
  const [trendingLoadingMore, setTrendingLoadingMore] = useState(false);
  const [trendingLoaded, setTrendingLoaded] = useState(0); // real (non-example) questions shown so far

  const [reportModal, setReportModal] = useState(null); // { question, answer } | null
  const [reportExplanation, setReportExplanation] = useState('');
  const [reportStatus, setReportStatus] = useState('idle'); // idle | submitting | success
  const [notifications, setNotifications] = useState([]);

  // Guest mode. No session, or an anonymous one, is a guest: they see the
  // chat, not the login form, until they open it (showAuth) or use up their
  // free questions. ?signup / ?login links still open straight on the form.
  const isGuest = !session || session.user?.is_anonymous === true;
  const [showAuth, setShowAuth] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.has('signup') || params.has('login');
  });
  const [guestLimit, setGuestLimit] = useState(2);
  const [guestLimitHit, setGuestLimitHit] = useState(false);
  // Set when the server shows a red card (see ask-referee/moderation.ts)
  const [redCard, setRedCard] = useState(null);
  const [guestUsed, setGuestUsed] = useState(() => {
    try { return Number(localStorage.getItem(GUEST_USED_KEY)) || 0; } catch { return 0; }
  });
  const openAuth = (view) => { setAuthView(view); setAuthError(null); setShowAuth(true); };

  // Dictation
  const [micSupported] = useState(() => !!(window.SpeechRecognition || window.webkitSpeechRecognition));
  const [recording, setRecording] = useState(false);
  const recognitionRef = useRef(null);

  const startRecording = () => {
    if (!micSupported || recording) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join(' ');
      setInput(prev => prev ? prev + ' ' + transcript : transcript);
    };
    rec.onend = () => setRecording(false);
    rec.onerror = () => setRecording(false);
    recognitionRef.current = rec;
    rec.start();
    setRecording(true);
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
  };

  // Check for existing session on mount
  useEffect(() => {
    let cancelled = false;

    const loadSession = (retriesLeft = 1) => {
      supabase.auth.getSession()
        .then(({ data: { session } }) => {
          if (cancelled) return;
          setSession(session);
          setLoading(false);
        })
        .catch(() => {
          if (cancelled) return;
          if (retriesLeft > 0) {
            // @supabase/gotrue-js can abort a getSession() call with
            // "Lock broken by another request with the 'steal' option" when
            // another mounted component's session check contends for the
            // same internal lock — this is transient and self-recovers, so
            // retry once instead of treating a valid session as logged out.
            loadSession(retriesLeft - 1);
            return;
          }
          setSession(null);
          setLoading(false);
        });
    };
    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // Don't gate on the getSession() call above settling — under auth lock
      // contention it can hang indefinitely while this listener still fires
      // with the correct session. Either path is sufficient to stop showing
      // "Loading...".
      setSession(session);
      setLoading(false);
      // Fired when the user lands here via a password-reset email link —
      // gate them into the "set new password" view instead of the normal app.
      if (_event === 'PASSWORD_RECOVERY') setPendingRecovery(true);
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Fetch unread report notifications on login
  useEffect(() => {
    if (!session || session.user?.is_anonymous) { setNotifications([]); return; }
    fetch(`https://iunehbdazfzgfclkvvgd.supabase.co/functions/v1/get-reports?mode=user-notifications`, {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(r => r.json())
      .then(d => { if (d.reports) setNotifications(d.reports); })
      .catch(() => {});
  }, [session]);

  // Replace the curated random sample questions with real trending questions
  // from across the platform (most-clicked first), once we can fetch them.
  // Falls back to (and pads out to 10 with) the curated list if there isn't
  // enough real history yet, since a mostly-empty list still needs examples.
  useEffect(() => {
    // Readable without a session too, so visitors see real rulings first.
    let stale = false; // the filter changed before this answered
    fetch(`${EDGE_BASE}/get-recent-questions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session?.access_token ?? SUPABASE_ANON_KEY}`,
        apikey: SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ruleset: trendingFilter }),
    })
      .then(r => r.json())
      .then(d => {
        if (stale) return;
        const real = (Array.isArray(d.questions) ? d.questions : [])
          .filter(q => q && typeof q.question === 'string');
        if (real.length === 0) return;
        const seen = new Set(real.map(suggestionKey));
        // The examples are IFAB questions, so they don't pad a filtered list
        const filler = trendingFilter ? [] : getRandomQuestions(ALL_SAMPLE_QUESTIONS.length)
          .filter(q => !seen.has(suggestionKey(q)))
          .slice(0, Math.max(0, SUGGESTION_COUNT - real.length));
        setTrendingRulesets(Array.isArray(d.rulesets) ? d.rulesets : []);
        setSampleQuestions([...real, ...filler]);
        setTrendingQuestions(true);
        setTrendingLoaded(real.length);
        setTrendingHasMore(Boolean(d.has_more));
      })
      .catch(() => {});
    return () => { stale = true; };
  }, [session, trendingFilter]);

  // "Show older questions": the next page of the same most-clicked-first list.
  const loadOlderQuestions = async () => {
    if (trendingLoadingMore) return;
    setTrendingLoadingMore(true);
    try {
      const r = await fetch(`${EDGE_BASE}/get-recent-questions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session?.access_token ?? SUPABASE_ANON_KEY}`,
          apikey: SUPABASE_ANON_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ offset: trendingLoaded, ruleset: trendingFilter }),
      });
      const d = await r.json();
      const more = (Array.isArray(d.questions) ? d.questions : []).filter(q => q && typeof q.question === 'string');
      setSampleQuestions(prev => {
        // Click counts can change between pages, so skip anything already shown
        const seen = new Set(prev.map(suggestionKey));
        return [...prev, ...more.filter(q => !seen.has(suggestionKey(q)))];
      });
      setTrendingLoaded(n => n + more.length);
      setTrendingHasMore(Boolean(d.has_more) && more.length > 0);
    } catch {
      // leave the button so they can try again
    } finally {
      setTrendingLoadingMore(false);
    }
  };

  const dismissNotification = async (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    // Direct fetch, not supabase.functions.invoke() — see sendMessage() for
    // why (invoke() can hang forever on a wedged auth lock).
    fetch('https://iunehbdazfzgfclkvvgd.supabase.co/functions/v1/process-report', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action: 'mark_read', report_id: id }),
    }).catch(() => {});
  };

  const submitReport = async () => {
    if (!reportModal || !reportExplanation.trim()) return;
    setReportStatus('submitting');
    try {
      // Direct fetch, not supabase.functions.invoke() — see sendMessage()
      // above for why: invoke() can hang forever if the SDK's internal auth
      // lock is wedged, which would leave reportStatus stuck on
      // 'submitting' with no way to recover.
      const res = await fetch(
        'https://iunehbdazfzgfclkvvgd.supabase.co/functions/v1/submit-report',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question: reportModal.question,
            vair_answer: reportModal.answer,
            explanation: reportExplanation,
          }),
        }
      );
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      setReportStatus('success');
    } catch {
      setReportStatus('idle');
    }
  };

  const closeReportModal = () => {
    setReportModal(null);
    setReportExplanation('');
    setReportStatus('idle');
  };

  // Public (no-session) edge functions behind the request-access and
  // forgot-password forms.
  const callPublicFunction = async (name, body) => {
    const res = await fetch(`${EDGE_BASE}/${name}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'apikey': SUPABASE_ANON_KEY,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.error) throw new Error(data?.error || `Request failed (${res.status})`);
    return data;
  };

  const switchAuthView = (view) => {
    setAuthView(view);
    setAuthError(null);
    setExistingAccountEmail(null);
    setResetEmailSent(false);
    setAccessRequested(null);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError(null);
    setExistingAccountEmail(null);
    setResetEmailSent(false);
    setLoading(true);

    try {
      if (authView === 'signup') {
        // Emails a link to create their password (request-access edge
        // function), or holds the sign-up for an admin if it can't send.
        const data = await callPublicFunction('request-access', {
          first_name: firstName,
          last_name: lastName,
          email,
          website: honeypot,
        });
        if (data.status === 'ended') {
          throw new Error('This account has been deactivated. Please contact the admin.');
        }
        if (data.status === 'exists') {
          setExistingAccountEmail(email.trim());
          return;
        }
        setAccessRequested(data.status);
      } else if (authView === 'forgot') {
        await callPublicFunction('request-password-reset', { email });
        setResetEmailSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error?.code === 'user_banned' || /banned/i.test(error?.message ?? '')) {
          throw new Error('This account has been disabled. Please check your email, or write to vaireferee@gmail.com.');
        }
        if (error) throw error;
      }
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetEmail = async () => {
    if (!existingAccountEmail) return;
    setLoading(true);
    setAuthError(null);
    try {
      await callPublicFunction('request-password-reset', { email: existingAccountEmail });
      setResetEmailSent(true);
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSetNewPassword = async (e) => {
    e.preventDefault();
    setRecoveryError(null);
    if (recoveryPassword.length < 6) {
      setRecoveryError('Password must be at least 6 characters.');
      return;
    }
    if (recoveryPassword !== recoveryPassword2) {
      setRecoveryError('Passwords do not match.');
      return;
    }
    setRecoverySaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: recoveryPassword });
      if (error) throw error;
      setPendingRecovery(false);
      setRecoveryPassword('');
      setRecoveryPassword2('');
    } catch (error) {
      setRecoveryError(error.message);
    } finally {
      setRecoverySaving(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setMessages([]);
  };

  const sendMessage = () => askQuestion(input);

  // A guest's first question signs them in anonymously (behind Turnstile when
  // configured), so the server can count their free questions per user.
  const ensureSession = async () => {
    if (session) return session;
    const captchaToken = await getCaptchaToken();
    const { data, error } = await supabase.auth.signInAnonymously(
      captchaToken ? { options: { captchaToken } } : undefined
    );
    if (error || !data?.session) {
      throw new Error(error?.message || 'Could not start a guest session. Please try again.');
    }
    setSession(data.session);
    return data.session;
  };

  const askQuestion = async (text, rules = ruleset) => {
    if (!text.trim() || chatLoading) return;

    const userMessage = { role: "user", content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setChatLoading(true);
    setError(null);

    try {
      const activeSession = await ensureSession();
      // Call the edge function directly with the access token already held
      // in React state, rather than supabase.functions.invoke(). invoke()
      // internally fetches the session via the SDK's auth lock, which can
      // get permanently wedged mid-session (same underlying issue as the
      // getSession()/signOut() lock contention fixed above) and hang
      // forever with no error — leaving the chat stuck on the "thinking"
      // indicator. This matches the pattern already used for notifications.
      const res = await fetch(
        'https://iunehbdazfzgfclkvvgd.supabase.co/functions/v1/ask-referee',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${activeSession.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ messages: [...messages, userMessage], ruleset: rules }),
        }
      );

      const data = await res.json();
      if (res.status === 429 && data.guest) {
        // Free questions used up: drop the unanswered question and show the
        // sign-up form, explaining why.
        if (data.guestLimit) setGuestLimit(data.guestLimit);
        setGuestLimitHit(true);
        setMessages(prev => prev.slice(0, -1));
        setInput(text);
        openAuth('signup');
        return;
      }
      if (data.redCard) {
        setMessages([]);
        setRedCard(data.error);
        return;
      }
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      if (typeof data.content !== 'string') {
        // Malformed success response — treat as an error instead of pushing
        // a message with no content, which previously crashed the whole
        // chat (the renderer called .split() on undefined,
        // unmounting the entire page to a blank screen).
        throw new Error('Received an empty response. Please try again.');
      }

      setMessages(prev => [...prev, {
        role: "assistant",
        content: data.content
      }]);
      if (data.guest) {
        if (data.guestLimit) setGuestLimit(data.guestLimit);
        setGuestUsed(data.guestQuestionsUsed ?? 0);
        try { localStorage.setItem(GUEST_USED_KEY, String(data.guestQuestionsUsed ?? 0)); } catch { /* private mode */ }
      }
    } catch (err) {
      setError(err.message || "Failed to get response. Please try again.");
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setChatLoading(false);
    }
  };

  // Clicking a suggested question: count the click (it drives the trending
  // order), then replay the answer VAiR already gave — no AI call, no tokens,
  // doesn't count toward the daily limit. Only questions with no saved
  // answer yet go to the AI.
  const handleSuggestionClick = (item) => {
    if (chatLoading) return;
    // Every open counts, including visitors with no session yet (they send
    // the public key) and repeat opens by the same person.
    const clickToken = session?.access_token || SUPABASE_ANON_KEY;
    fetch(`${EDGE_BASE}/get-recent-questions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${clickToken}`, apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'click', question: item.question, ruleset: item.ruleset }),
    }).catch(() => {});
    // Follow-ups stay on the rules this question was answered under
    const rules = rulesetById(item.ruleset).id;
    setRuleset(rules);
    if (item.answer) {
      setError(null);
      setMessages(prev => [...prev, { role: "user", content: item.question }, { role: "assistant", content: item.answer }]);
    } else {
      askQuestion(item.question, rules);
    }
  };

  // The question box: mic, text field and send button. Shown above the
  // trending questions on the landing page, and pinned to the bottom once a
  // conversation starts.
  const inputRow = (
      <div className="vair-input-row" style={{
        maxWidth: 700,
        width: "100%",
        margin: "0 auto",
        display: "flex",
        gap: 12,
      }}>
        <select
          className="vair-ruleset-select"
          value={ruleset}
          onChange={e => setRuleset(e.target.value)}
          disabled={chatLoading}
          aria-label="Rules to answer from"
          title="Answers are based on these rules"
          style={{
            width: 180,
            minHeight: 52,
            padding: "0 10px",
            background: "#0b1f24",
            border: `1px solid ${ruleset === DEFAULT_RULESET ? "rgba(29,158,117,0.3)" : "rgba(29,158,117,0.8)"}`,
            borderRadius: 12,
            color: "#e8f5e9",
            fontSize: 14,
            fontFamily: "inherit",
            textOverflow: "ellipsis",
            cursor: chatLoading ? "default" : "pointer",
          }}
        >
          {RULESETS.map(r => (
            <option key={r.id} value={r.id} style={{ background: "#0b1f24", color: "#e8f5e9" }}>{r.label}</option>
          ))}
        </select>
        <style>{`@keyframes mic-pulse{0%,100%{box-shadow:0 0 0 0 rgba(29,158,117,0.7)}50%{box-shadow:0 0 0 8px rgba(29,158,117,0)}}`}</style>
        {/* Mic button */}
        <button
          disabled={!micSupported}
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onMouseLeave={stopRecording}
          onTouchStart={e => { e.preventDefault(); startRecording(); }}
          onTouchEnd={stopRecording}
          title={micSupported ? (recording ? "Listening…" : "Hold to dictate") : "Speech recognition not supported in this browser"}
          style={{
            background: recording ? "rgba(29,158,117,0.15)" : "rgba(10,30,15,0.3)",
            border: `1px solid ${recording ? "rgba(29,158,117,0.8)" : micSupported ? "rgba(29,158,117,0.3)" : "rgba(29,158,117,0.15)"}`,
            borderRadius: 12,
            color: micSupported ? (recording ? "#5ecda4" : "rgba(232,245,233,0.85)") : "rgba(232,245,233,0.25)",
            fontSize: 20,
            cursor: micSupported ? "pointer" : "not-allowed",
            minWidth: 52,
            alignSelf: "stretch",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s",
            animation: recording ? "mic-pulse 1s ease-in-out infinite" : "none",
            userSelect: "none",
            WebkitUserSelect: "none",
          }}
        >
          🎤
        </button>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Ask about a refereeing decision... (Shift+Enter for new line)"
          disabled={chatLoading}
          style={{
            flex: 1,
            minWidth: 0,
            minHeight: 52,
            maxHeight: 200,
            padding: "14px 16px",
            background: "rgba(10,30,15,0.3)",
            border: "1px solid rgba(29,158,117,0.3)",
            borderRadius: 12,
            color: "#e8f5e9",
            fontSize: 15,
            fontFamily: "inherit",
            resize: "none",
            outline: "none",
            lineHeight: 1.5,
            transition: "border-color 0.2s",
          }}
          onFocus={e => e.target.style.borderColor = "rgba(29,158,117,0.7)"}
          onBlur={e => e.target.style.borderColor = "rgba(29,158,117,0.3)"}
        />
        <button
          onClick={() => sendMessage()}
          disabled={chatLoading || !input.trim()}
          style={{
            background: chatLoading || !input.trim()
              ? "rgba(29,158,117,0.2)"
              : "linear-gradient(135deg, #0e7a58, #0a5c43)",
            border: "1px solid rgba(29,158,117,0.4)",
            borderRadius: 12,
            padding: "0 20px",
            color: chatLoading || !input.trim() ? "#1d9e75" : "#e8f5e9",
            fontSize: 20,
            cursor: chatLoading || !input.trim() ? "default" : "pointer",
            transition: "all 0.2s",
            minWidth: 52,
          }}
        >
          {chatLoading ? "⏳" : "🟢"}
        </button>
      </div>
  );

  if (inviteToken) {
    return (
      <InviteAccept
        token={inviteToken}
        onDone={() => {
          window.history.replaceState(null, '', window.location.pathname);
          setInviteToken(null);
        }}
      />
    );
  }

  // Show loading state while checking auth
  if (loading) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0a1628, #0d2137)",
        color: "#e8f5e9",
      }}>
        <div style={{ fontSize: 24 }}>Loading...</div>
      </div>
    );
  }

  // User clicked a password-reset email link — force setting a new password
  // before letting them into the app, regardless of the recovery session.
  if (pendingRecovery) {
    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0a1628, #0d2137)",
        color: "#e8f5e9",
        padding: 20,
      }}>
        <div style={{
          background: "rgba(13, 33, 55, 0.8)",
          borderRadius: 16,
          padding: 40,
          maxWidth: 400,
          width: "100%",
          border: "1px solid rgba(29,158,117,0.3)",
        }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <img src="/vair-logo.svg" alt="VAiR logo" style={{ width: 220, maxWidth: "100%" }} />
          </div>
          <h2 style={{ textAlign: "center", fontSize: 18, color: "#5ecda4", marginBottom: 8 }}>
            Set a new password
          </h2>
          <p style={{ textAlign: "center", fontSize: 13, color: "rgba(232,245,233,0.5)", marginBottom: 24 }}>
            Choose a new password for your account.
          </p>
          <form onSubmit={handleSetNewPassword} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <input
              type="password"
              placeholder="New password"
              value={recoveryPassword}
              onChange={(e) => setRecoveryPassword(e.target.value)}
              required
              style={{
                padding: 12,
                borderRadius: 8,
                border: "1px solid rgba(29,158,117,0.3)",
                background: "rgba(10,30,15,0.5)",
                color: "#e8f5e9",
                fontSize: 16,
                outline: "none",
              }}
            />
            <input
              type="password"
              placeholder="Confirm new password"
              value={recoveryPassword2}
              onChange={(e) => setRecoveryPassword2(e.target.value)}
              required
              style={{
                padding: 12,
                borderRadius: 8,
                border: "1px solid rgba(29,158,117,0.3)",
                background: "rgba(10,30,15,0.5)",
                color: "#e8f5e9",
                fontSize: 16,
                outline: "none",
              }}
            />
            {recoveryError && (
              <div style={{
                padding: 12,
                borderRadius: 8,
                background: "rgba(211,47,47,0.1)",
                border: "1px solid rgba(211,47,47,0.3)",
                color: "#ef5350",
                fontSize: 14,
              }}>
                {recoveryError}
              </div>
            )}
            <button
              type="submit"
              disabled={recoverySaving}
              style={{
                padding: 12,
                borderRadius: 8,
                border: "none",
                background: recoverySaving ? "rgba(29,158,117,0.2)" : "linear-gradient(135deg, #0e7a58, #0a5c43)",
                color: recoverySaving ? "#1d9e75" : "#e8f5e9",
                fontSize: 16,
                fontWeight: "bold",
                cursor: recoverySaving ? "default" : "pointer",
              }}
            >
              {recoverySaving ? "Saving…" : "Set new password"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Auth form: guests (no session, or an anonymous one) see it when they ask
  // for it or have used up their free questions; otherwise they get the chat.
  if (redCard) {
    return (
      <div style={{
        minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24, background: "#0a1628", color: "#e8f5e9", textAlign: "center",
      }}>
        <div role="alert" style={{ maxWidth: 480 }}>
          <div aria-hidden="true" style={{
            width: 90, height: 126, margin: "0 auto 28px", borderRadius: 10,
            background: "#d32f2f", transform: "rotate(8deg)", boxShadow: "0 12px 32px rgba(211,47,47,0.4)",
          }} />
          <p style={{ fontSize: 17, lineHeight: 1.6, margin: "0 0 24px" }}>{redCard.replace(/^🟥 /, "")}</p>
          <button
            onClick={async () => {
              // Guests keep their session: it's what keeps them blocked.
              if (!isGuest) await supabase.auth.signOut({ scope: 'local' });
              setRedCard(null);
            }}
            style={{
              background: "transparent", border: "1px solid rgba(232,245,233,0.3)", borderRadius: 8,
              color: "#e8f5e9", fontSize: 14, padding: "10px 24px", cursor: "pointer",
            }}
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  if (isGuest && showAuth) {
    const authInputStyle = {
      padding: 12,
      borderRadius: 8,
      border: "1px solid rgba(29,158,117,0.3)",
      background: "rgba(10,30,15,0.5)",
      color: "#e8f5e9",
      fontSize: 16,
      outline: "none",
    };
    const authLinkStyle = {
      background: "transparent",
      border: "none",
      color: "#5ecda4",
      fontSize: 13,
      cursor: "pointer",
      textDecoration: "underline",
    };

    return (
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0a1628, #0d2137)",
        color: "#e8f5e9",
        padding: 20,
      }}>
        <div style={{
          background: "rgba(13, 33, 55, 0.8)",
          borderRadius: 16,
          padding: 40,
          maxWidth: 400,
          width: "100%",
          border: "1px solid rgba(29,158,117,0.3)",
        }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <img src="/vair-logo.svg" alt="VAiR logo" style={{ width: 220, maxWidth: "100%" }} />
          </div>

          {guestLimitHit && (
            <div style={{
              padding: 12,
              borderRadius: 8,
              marginBottom: 20,
              background: "rgba(29,158,117,0.1)",
              border: "1px solid rgba(29,158,117,0.3)",
              fontSize: 14,
              lineHeight: 1.5,
              textAlign: "center",
            }}>
              You've used your {guestLimit} free questions. Sign up free to keep
              asking VAiR, or log in if you already have an account.
            </div>
          )}

          <div style={{
            display: "flex",
            gap: 8,
            marginBottom: 24,
            borderBottom: "1px solid rgba(29,158,117,0.2)",
          }}>
            <button
              onClick={() => switchAuthView('login')}
              style={{
                flex: 1,
                padding: "12px 0",
                background: "transparent",
                border: "none",
                borderBottom: authView !== 'signup' ? "2px solid #1d9e75" : "none",
                color: authView !== 'signup' ? "#1d9e75" : "rgba(232,245,233,0.6)",
                fontSize: 16,
                cursor: "pointer",
                fontWeight: authView !== 'signup' ? "bold" : "normal",
              }}
            >
              Login
            </button>
            <button
              onClick={() => switchAuthView('signup')}
              style={{
                flex: 1,
                padding: "12px 0",
                background: "transparent",
                border: "none",
                borderBottom: authView === 'signup' ? "2px solid #1d9e75" : "none",
                color: authView === 'signup' ? "#1d9e75" : "rgba(232,245,233,0.6)",
                fontSize: 16,
                cursor: "pointer",
                fontWeight: authView === 'signup' ? "bold" : "normal",
              }}
            >
              Sign Up
            </button>
          </div>

          {authView === 'signup' && accessRequested ? (
            <div style={{
              padding: 20,
              borderRadius: 8,
              background: "rgba(29,158,117,0.1)",
              border: "1px solid rgba(29,158,117,0.3)",
              color: "#5ecda4",
              fontSize: 14,
              lineHeight: 1.6,
              textAlign: "center",
            }}>
              {accessRequested === 'sent'
                ? <>📧 Almost there, {firstName.trim()}! We've emailed <strong>{email.trim()}</strong> a link to create your password. Check your inbox (and spam folder).</>
                : accessRequested === 'pending'
                ? <>✅ We already have your request for <strong>{email.trim()}</strong>. You'll get an email with a link to create your password as soon as it's approved.</>
                : <>✅ Thanks, {firstName.trim()}! You'll get an email at <strong>{email.trim()}</strong> with a link to create your password as soon as it's approved.</>}
            </div>
          ) : authView === 'forgot' && resetEmailSent ? (
            <div style={{
              padding: 20,
              borderRadius: 8,
              background: "rgba(29,158,117,0.1)",
              border: "1px solid rgba(29,158,117,0.3)",
              color: "#5ecda4",
              fontSize: 14,
              lineHeight: 1.6,
              textAlign: "center",
            }}>
              ✅ If there's a VAiR account for <strong>{email.trim()}</strong>, we've sent it a link to reset the password. Check your inbox (and spam folder).
            </div>
          ) : (
          <form onSubmit={handleAuth} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {authView === 'signup' && (
              <>
                <div style={{ fontSize: 13, color: "rgba(232,245,233,0.6)", lineHeight: 1.5 }}>
                  Free: 5 questions a day, plus the referee tools. We'll email you a link to create your password.
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <input
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    autoComplete="given-name"
                    style={{ ...authInputStyle, flex: 1, minWidth: 0 }}
                  />
                  <input
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    autoComplete="family-name"
                    style={{ ...authInputStyle, flex: 1, minWidth: 0 }}
                  />
                </div>
                {/* Honeypot: hidden from people, filled in by bots */}
                <input
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ position: "absolute", left: -10000, width: 1, height: 1, opacity: 0 }}
                />
              </>
            )}
            {authView === 'forgot' && (
              <div style={{ fontSize: 13, color: "rgba(232,245,233,0.6)", lineHeight: 1.5 }}>
                Enter your account's email and we'll send you a link to choose a new password.
              </div>
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              style={authInputStyle}
            />
            {authView === 'login' && (
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={authInputStyle}
              />
            )}
            {authError && (
              <div style={{
                padding: 12,
                borderRadius: 8,
                background: "rgba(211,47,47,0.1)",
                border: "1px solid rgba(211,47,47,0.3)",
                color: "#ef5350",
                fontSize: 14,
              }}>
                {authError}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: 12,
                borderRadius: 8,
                border: "none",
                background: loading ? "rgba(29,158,117,0.2)" : "linear-gradient(135deg, #0e7a58, #0a5c43)",
                color: loading ? "#1d9e75" : "#e8f5e9",
                fontSize: 16,
                fontWeight: "bold",
                cursor: loading ? "default" : "pointer",
              }}
            >
              {loading
                ? (authView === 'login' ? "Loading..." : "Sending…")
                : ({ login: 'Login', signup: 'Sign up free', forgot: 'Send reset link' })[authView]}
            </button>
            {authView === 'login' && (
              <button type="button" onClick={() => switchAuthView('forgot')} style={authLinkStyle}>
                Forgot password?
              </button>
            )}
          </form>
          )}

          {authView === 'forgot' && (
            <div style={{ textAlign: "center", marginTop: 16 }}>
              <button type="button" onClick={() => switchAuthView('login')} style={authLinkStyle}>
                ← Back to login
              </button>
            </div>
          )}

          {existingAccountEmail && (
            <div style={{
              marginTop: 16,
              padding: 16,
              borderRadius: 8,
              background: "rgba(255,193,7,0.08)",
              border: "1px solid rgba(255,193,7,0.3)",
            }}>
              <div style={{ color: "#ffc107", fontSize: 14, marginBottom: 10 }}>
                An account with <strong>{existingAccountEmail}</strong> already exists — log in instead, or set a new password if you've forgotten it.
              </div>
              {resetEmailSent ? (
                <div style={{ color: "#5ecda4", fontSize: 13 }}>
                  ✅ Check your email for a link to set a new password.
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleSendResetEmail}
                  disabled={loading}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 8,
                    border: "none",
                    background: loading ? "rgba(29,158,117,0.2)" : "linear-gradient(135deg, #0e7a58, #0a5c43)",
                    color: "#e8f5e9",
                    fontSize: 14,
                    fontWeight: "bold",
                    cursor: loading ? "default" : "pointer",
                  }}
                >
                  {loading ? "Sending…" : "Create a new password"}
                </button>
              )}
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: 20 }}>
            <button
              onClick={() => setShowAuth(false)}
              style={{
                background: "transparent",
                border: "none",
                color: "#5ecda4",
                fontSize: 13,
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              ← Back to the AI Referee
            </button>
          </div>

          {onNavigate && (
            <div style={{ textAlign: "center", marginTop: 20 }}>
              <button
                onClick={() => onNavigate('features')}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#5ecda4",
                  fontSize: 13,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                ✨ See what VAiR can do →
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main chat interface (registered users, and guests using their free questions)
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      height: "100vh",
      background: "transparent",
      color: "#e8f5e9",
      fontFamily: "system-ui, -apple-system, sans-serif",
    }}>
      {/* Header */}
      <div className={isGuest ? "vair-guest-header" : undefined} style={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        background: "rgba(10,22,40,0.95)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid rgba(29,158,117,0.2)",
        padding: "16px 24px 16px 120px",
      }}>
        <div className="vair-header-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div className="vair-header-title">
            <h1 style={{
              fontSize: 28,
              fontWeight: "bold",
              margin: 0,
              background: "linear-gradient(135deg, #1d9e75, #5ecda4)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
              ⚽ Virtual Assistant Intelligence Referee
            </h1>
            <p style={{
              fontSize: 14,
              color: "rgba(232,245,233,0.6)",
              margin: "4px 0 0 0",
            }}>
              AI-powered referee assistant | IFAB Laws of the Game 2026/27
            </p>
          </div>

          {isGuest && (
            <div className="vair-header-actions" style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
              <span style={{ fontSize: 13, color: "rgba(232,245,233,0.6)" }}>
                {Math.max(0, guestLimit - guestUsed)} of {guestLimit} free questions left
              </span>
              <button
                onClick={() => openAuth('login')}
                style={{
                  padding: "7px 14px",
                  borderRadius: 8,
                  border: "1px solid rgba(29,158,117,0.3)",
                  background: "rgba(10,22,40,0.8)",
                  color: "#1d9e75",
                  fontSize: 13,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Log in
              </button>
              <button
                onClick={() => openAuth('signup')}
                style={{
                  padding: "7px 14px",
                  borderRadius: 8,
                  border: "none",
                  background: "linear-gradient(135deg, #0e7a58, #0a5c43)",
                  color: "#e8f5e9",
                  fontSize: 13,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                Sign up free
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Messages Area */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: "24px",
      }}>
        {messages.length > 0 && (
          <div style={{ maxWidth: 700, margin: "0 auto 16px" }}>
            <button
              onClick={() => { setMessages([]); setError(null); setRuleset(DEFAULT_RULESET); }}
              disabled={chatLoading}
              title="Start over and go back to the trending questions"
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                border: "1px solid rgba(29,158,117,0.3)",
                background: "rgba(10,22,40,0.6)",
                color: "#5ecda4",
                fontSize: 14,
                cursor: chatLoading ? "default" : "pointer",
                opacity: chatLoading ? 0.5 : 1,
              }}
            >
              ← Back to questions
            </button>
          </div>
        )}

        {messages.length === 0 && (
          <div style={{ position: "relative" }}>
          {!isGuest && <RulesetLogoColumn side="left" />}
          {!isGuest && <RulesetLogoColumn side="right" />}
          <div style={{
            maxWidth: 700,
            margin: "0 auto",
            textAlign: "center",
          }}>
            <div style={{
              fontSize: 48,
              marginBottom: 16,
            }}>🟢</div>
            <h2 style={{
              fontSize: 24,
              fontWeight: "600",
              marginBottom: 12,
              color: "#5ecda4",
            }}>
              Ask about any refereeing decision
            </h2>
            <p style={{
              fontSize: 16,
              color: "rgba(232,245,233,0.7)",
              marginBottom: 32,
            }}>
              Get instant answers based on the official IFAB Laws of the Game
            </p>
            {isGuest && (
              <p style={{
                fontSize: 14,
                color: "rgba(232,245,233,0.6)",
                margin: "-20px auto 24px",
                maxWidth: 560,
                lineHeight: 1.5,
              }}>
                Preparing for your next match, or settling a debate about last night's
                VAR call? Try it free: {guestLimit} questions, no sign-up needed.
                The rulings below are free to read.
              </p>
            )}
            {isGuest && <GuestRulesetLogos />}
            {isGuest && (
              <div style={{ fontSize: 13, color: "#8fd9bb", margin: "0 0 28px" }}>
                ✅ Up to date for 2026/27: IFAB Laws of the Game, ECNL, MLS NEXT Academy and college (NCAA)
                rules, plus EA, National 1 and high school (NFHS &amp; Washington WIAA)
              </div>
            )}
            {!isGuest && <div style={{
              display: "inline-block",
              margin: "0 0 28px",
              padding: "10px 18px",
              background: "rgba(29,158,117,0.12)",
              border: "1px solid rgba(29,158,117,0.35)",
              borderRadius: 10,
              color: "#8fd9bb",
              fontSize: 13,
            }}>
              ✅ Fully up to date for the 2026/27 season — IFAB Laws of the Game, EA, ECNL, National 1, MLS NEXT Academy, High School (NFHS & Washington WIAA), and College (NCAA) rules
            </div>}
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              alignItems: "center",
            }}>
              <div style={{ maxWidth: 600, width: "100%" }}>{inputRow}</div>
              {isGuest && (
                <div style={{
                  maxWidth: 600,
                  width: "100%",
                  boxSizing: "border-box",
                  textAlign: "left",
                  padding: "14px 18px",
                  background: "rgba(29,158,117,0.08)",
                  border: "1px solid rgba(29,158,117,0.3)",
                  borderRadius: 12,
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: "rgba(232,245,233,0.8)",
                }}>
                  <div style={{ fontWeight: 600, color: "#5ecda4", marginBottom: 6 }}>
                    Sign up free to unlock
                  </div>
                  <div>🔁 <b>More questions:</b> 5 every day instead of {guestLimit} in total</div>
                  <div>🧰 <b>Referee tools:</b> misconduct report writer, games organizer, and reporting answers for review</div>
                  <button
                    onClick={() => openAuth('signup')}
                    style={{
                      marginTop: 12,
                      padding: "8px 16px",
                      borderRadius: 8,
                      border: "none",
                      background: "linear-gradient(135deg, #0e7a58, #0a5c43)",
                      color: "#e8f5e9",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Sign up free
                  </button>
                </div>
              )}
              <div style={{
                maxWidth: 600,
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 12,
                margin: "10px 0 0",
                color: "rgba(232,245,233,0.45)",
                fontSize: 12,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
              }}>
                <div style={{ flex: 1, height: 1, background: "rgba(29,158,117,0.25)" }} />
                or
                <div style={{ flex: 1, height: 1, background: "rgba(29,158,117,0.25)" }} />
              </div>
              <div style={{ fontSize: 15, color: "#8fd9bb", textAlign: "center", marginBottom: 8 }}>
                {trendingQuestions
                  ? "🔥 Check the Trending Questions other referees are asking"
                  : "💡 Try one of these example questions"}
                <div style={{ fontSize: 22, marginTop: 4, animation: "hint-bounce 1.6s ease-in-out infinite" }}>↓</div>
              </div>
              <div style={{ maxWidth: 600, width: "100%", textAlign: "left", marginBottom: 2 }}>
                <div style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "rgba(232,245,233,0.55)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}>
                  {trendingQuestions ? "🔥 Trending Questions" : "💡 Try a question"}
                </div>
                <div style={{ fontSize: 13, color: "rgba(232,245,233,0.5)", marginTop: 4 }}>
                  👆 Tap a question to see its answer{trendingQuestions ? " — ⚡ marks an instant answer other referees already got" : ""}
                </div>
              </div>
              {trendingQuestions && trendingRulesets.length > 1 && (
                <div role="group" aria-label="Filter trending questions by rules" style={{
                  maxWidth: 600, width: "100%", display: "flex", flexWrap: "wrap", gap: 8,
                }}>
                  {[{ id: null }, ...trendingRulesets].map(({ id, count }) => {
                    const active = trendingFilter === id;
                    return (
                      <button
                        key={id ?? "all"}
                        onClick={() => setTrendingFilter(id)}
                        aria-pressed={active}
                        style={{
                          padding: "6px 14px",
                          borderRadius: 999,
                          border: `1px solid ${active ? "#1d9e75" : "rgba(29,158,117,0.35)"}`,
                          background: active ? "#0e7a58" : "none",
                          color: active ? "#ffffff" : "#8fd9bb",
                          fontSize: 13,
                          cursor: "pointer",
                        }}
                      >
                        {id ? `${rulesetById(id).tag} (${count})` : "All"}
                      </button>
                    );
                  })}
                </div>
              )}
              {sampleQuestions.map(q => (
                <button
                  key={suggestionKey(q)}
                  onClick={() => handleSuggestionClick(q)}
                  style={{
                    maxWidth: 600,
                    width: "100%",
                    padding: "12px 16px",
                    background: "rgba(10,30,15,0.3)",
                    border: "1px solid rgba(29,158,117,0.2)",
                    borderRadius: 12,
                    color: "#c8e6c9",
                    fontSize: 15,
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "rgba(10,30,15,0.5)";
                    e.currentTarget.style.borderColor = "rgba(29,158,117,0.4)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(10,30,15,0.3)";
                    e.currentTarget.style.borderColor = "rgba(29,158,117,0.2)";
                  }}
                >
                  <span style={{ flex: 1, minWidth: 0 }}>{q.question}</span>
                  <span title={`Answered under ${rulesetById(q.ruleset).label}`} style={{
                    flexShrink: 0, padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 600,
                    background: "rgba(29,158,117,0.18)", color: "#8fd9bb", whiteSpace: "nowrap",
                  }}>
                    {rulesetById(q.ruleset).tag}
                  </span>
                  {(q.answer || q.clicks > 0) && (
                    <span style={{ display: "flex", gap: 6, flexShrink: 0, fontSize: 12, color: "#8fd9bb" }}>
                      {q.clicks > 0 && (
                        <span title={`Opened ${q.clicks} ${q.clicks === 1 ? "time" : "times"}`}>👁 {q.clicks}</span>
                      )}
                      {q.answer && <span title="Instant answer">⚡</span>}
                    </span>
                  )}
                </button>
              ))}
              {trendingQuestions && (trendingHasMore || trendingLoadingMore) && (
                <button
                  onClick={loadOlderQuestions}
                  disabled={trendingLoadingMore}
                  style={{
                    marginTop: 4,
                    padding: "8px 18px",
                    background: "none",
                    border: "1px solid rgba(29,158,117,0.35)",
                    borderRadius: 999,
                    color: "#8fd9bb",
                    fontSize: 13,
                    cursor: trendingLoadingMore ? "default" : "pointer",
                    opacity: trendingLoadingMore ? 0.6 : 1,
                  }}
                >
                  {trendingLoadingMore ? "Loading…" : "↓ Show older questions"}
                </button>
              )}
            </div>
          </div>
          </div>
        )}

        {messages.map((msg, idx) => {
          const prevUserMsg = msg.role === 'assistant'
            ? messages.slice(0, idx).filter(m => m.role === 'user').pop()
            : null;
          const { text, links } = msg.role === 'assistant' ? splitAnswer(msg.content) : { text: msg.content, links: [] };
          return (
            <div key={idx} style={{ maxWidth: 700, margin: msg.role === "user" ? "0 0 16px auto" : "0 auto 16px 0" }}>
              <div
                style={{
                  padding: "14px 18px",
                  background: msg.role === "user"
                    ? "linear-gradient(135deg, #0a1e0f, #1b4d20)"
                    : "rgba(13,33,55,0.5)",
                  border: `1px solid ${msg.role === "user" ? "rgba(29,158,117,0.3)" : "rgba(29,158,117,0.15)"}`,
                  borderRadius: 16,
                  fontSize: 15,
                  lineHeight: 1.6,
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-word",
                }}
              >{msg.role === 'assistant' ? renderMessage(text) : text}<AnswerLinks links={links} /></div>
              {msg.role === 'assistant' && !isGuest && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                  <button
                    onClick={() => setReportModal({ question: prevUserMsg?.content || '', answer: msg.content })}
                    title="Report this answer as incorrect"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'rgba(232,245,233,0.3)',
                      fontSize: 12,
                      cursor: 'pointer',
                      padding: '2px 6px',
                      borderRadius: 6,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = 'rgba(239,154,154,0.8)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(232,245,233,0.3)'}
                  >
                    🚩 Report
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {chatLoading && (
          <div style={{
            maxWidth: 700,
            margin: "0 auto 16px 0",
            padding: "14px 18px",
            background: "rgba(13,33,55,0.5)",
            border: "1px solid rgba(29,158,117,0.15)",
            borderRadius: 16,
          }}>
            <span style={{ animation: "pulse 1.5s ease-in-out infinite" }}>●</span>
            <span style={{ animation: "pulse 1.5s ease-in-out 0.2s infinite" }}>●</span>
            <span style={{ animation: "pulse 1.5s ease-in-out 0.4s infinite" }}>●</span>
          </div>
        )}

        {error && (
          <div style={{
            maxWidth: 700,
            margin: "0 auto 16px 0",
            padding: "14px 18px",
            background: "rgba(211,47,47,0.1)",
            border: "1px solid rgba(211,47,47,0.3)",
            borderRadius: 16,
            color: "#ef5350",
          }}>
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area — on the landing page it sits above the trending questions instead */}
      {messages.length > 0 && (
        <div style={{
          position: "sticky",
          bottom: 0,
          background: "rgba(10,22,40,0.95)",
          backdropFilter: "blur(10px)",
          borderTop: "1px solid rgba(29,158,117,0.2)",
          padding: "16px 24px",
        }}>
          {inputRow}
        </div>
      )}

      {/* Footer Credits */}
      <div style={{
        position: "fixed",
        bottom: 8,
        right: 16,
        fontSize: 10,
        color: "rgba(232,245,233,0.4)",
        fontFamily: "monospace",
        zIndex: 5,
      }}>
        © 2026 • Built by Fede{typeof __RELEASE_DATE__ !== 'undefined' ? ` • ${__RELEASE_DATE__}` : ''}
      </div>

      {/* Notification banners for processed reports */}
      {notifications.map(n => (
        <div key={n.id} style={{
          position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)',
          zIndex: 999, maxWidth: 520, width: '90%',
          background: n.status === 'rejected' ? 'rgba(183,28,28,0.95)' : 'rgba(27,94,32,0.95)',
          border: `1px solid ${n.status === 'rejected' ? 'rgba(239,83,80,0.5)' : 'rgba(29,158,117,0.5)'}`,
          borderRadius: 12, padding: '14px 18px',
          color: '#e8f5e9', fontSize: 13,
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>
            {n.status === 'rejected' ? '❌ Your answer report was reviewed' : '✅ Your answer report was accepted'}
          </div>
          <div style={{ opacity: 0.85, marginBottom: 8, fontSize: 12 }}>
            <strong>Your question:</strong> {n.question.slice(0, 120)}{n.question.length > 120 ? '…' : ''}
          </div>
          {n.status === 'rejected' && n.rejection_reason && (
            <div style={{ opacity: 0.85, marginBottom: 8, fontSize: 12 }}>
              <strong>Reason:</strong> {n.rejection_reason}
            </div>
          )}
          <button
            onClick={() => dismissNotification(n.id)}
            style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 6, color: '#e8f5e9', fontSize: 12, padding: '4px 12px', cursor: 'pointer' }}
          >
            Dismiss
          </button>
        </div>
      ))}

      {/* Report modal */}
      {reportModal && (
        <div
          onClick={closeReportModal}
          style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ background: '#0d2137', border: '1px solid rgba(29,158,117,0.25)', borderRadius: 16, padding: '28px 24px', width: '100%', maxWidth: 500, boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}
          >
            {reportStatus === 'success' ? (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <div style={{ fontSize: 44, marginBottom: 12 }}>✅</div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#5ecda4', marginBottom: 8 }}>Report submitted</h3>
                <p style={{ fontSize: 13, color: 'rgba(232,245,233,0.6)', marginBottom: 20 }}>
                  Thank you — we will review the correction and address it accordingly.
                </p>
                <button onClick={closeReportModal} style={{ background: 'linear-gradient(135deg,#0e7a58,#1d9e75)', border: 'none', borderRadius: 8, color: '#fff', fontSize: 14, fontWeight: 600, padding: '10px 24px', cursor: 'pointer' }}>Close</button>
              </div>
            ) : (
              <>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#ef9a9a', marginBottom: 16 }}>🚩 Report incorrect answer</h3>
                <div style={{ fontSize: 12, color: 'rgba(232,245,233,0.5)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.07em' }}>VAIR's answer</div>
                <div style={{ background: 'rgba(10,22,40,0.6)', border: '1px solid rgba(29,158,117,0.15)', borderRadius: 8, padding: '10px 12px', fontSize: 13, color: 'rgba(232,245,233,0.7)', marginBottom: 16, maxHeight: 100, overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
                  {reportModal.answer.slice(0, 300)}{reportModal.answer.length > 300 ? '…' : ''}
                </div>
                <div style={{ fontSize: 12, color: 'rgba(232,245,233,0.5)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Why is this wrong? <span style={{ color: '#ef9a9a' }}>*</span></div>
                <textarea
                  value={reportExplanation}
                  onChange={e => setReportExplanation(e.target.value)}
                  placeholder="Explain why this answer is incorrect and what the correct ruling should be…"
                  style={{ width: '100%', minHeight: 100, background: 'rgba(10,22,40,0.7)', border: '1px solid rgba(29,158,117,0.3)', borderRadius: 8, color: '#e8f5e9', fontSize: 13, padding: '10px 12px', resize: 'vertical', outline: 'none', boxSizing: 'border-box', fontFamily: 'system-ui,-apple-system,sans-serif', marginBottom: 16 }}
                />
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                  <button onClick={closeReportModal} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: 8, color: '#e8f5e9', fontSize: 14, padding: '10px 20px', cursor: 'pointer' }}>Cancel</button>
                  <button
                    onClick={submitReport}
                    disabled={reportStatus === 'submitting' || !reportExplanation.trim()}
                    style={{ background: 'linear-gradient(135deg,#b71c1c,#e53935)', border: 'none', borderRadius: 8, color: '#fff', fontSize: 14, fontWeight: 600, padding: '10px 20px', cursor: reportStatus === 'submitting' || !reportExplanation.trim() ? 'default' : 'pointer', opacity: reportStatus === 'submitting' || !reportExplanation.trim() ? 0.6 : 1 }}
                  >
                    {reportStatus === 'submitting' ? 'Submitting…' : 'Submit report'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
        @media (max-width: 1199px) {
          .vair-ruleset-logos { display: none !important; }
        }
        @media (max-width: 640px) {
          .vair-input-row { flex-wrap: wrap; }
          .vair-ruleset-select { width: 100% !important; min-height: 44px !important; }
          /* Guests: title beside the fixed logo, buttons on their own row below */
          .vair-guest-header { padding: 12px 16px !important; }
          .vair-guest-header .vair-header-row { flex-direction: column; align-items: stretch !important; gap: 10px; }
          .vair-guest-header .vair-header-title { padding-left: 92px; min-height: 60px; }
          .vair-guest-header h1 { font-size: 18px !important; line-height: 1.25; }
          .vair-guest-header .vair-header-title p { font-size: 12px !important; }
          .vair-header-actions span { width: 100%; text-align: center; }
          .vair-header-actions button { flex: 1; min-height: 44px; }
        }
        @keyframes hint-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }
      `}</style>
    </div>
  );
}
