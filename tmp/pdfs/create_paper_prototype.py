import json, math
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph, Table, TableStyle
from reportlab.lib.enums import TA_LEFT

ROOT=Path('/Users/pj/Desktop/personal-finance-game')
DATA=json.loads((ROOT/'tmp/pdfs/paper-data.json').read_text())
OUT=ROOT/'output/pdf/money-run-paper-prototype.pdf'
W,H=612,792; M=40; CW=W-2*M
INK=colors.HexColor('#172027'); GRAY=colors.HexColor('#59636b'); LIGHT=colors.HexColor('#f1f2f3'); LINE=colors.HexColor('#9da4a9')
c=canvas.Canvas(str(OUT),pagesize=(W,H)); c.setTitle('Money Run - Print-and-Test Paper Prototype'); c.setAuthor('Money Run project')
styles={
 'body':ParagraphStyle('body',fontName='Helvetica',fontSize=10.5,leading=15,textColor=INK),
 'small':ParagraphStyle('small',fontName='Helvetica',fontSize=9,leading=12,textColor=GRAY),
 'tiny':ParagraphStyle('tiny',fontName='Helvetica',fontSize=8,leading=10.5,textColor=GRAY),
 'bold':ParagraphStyle('bold',fontName='Helvetica-Bold',fontSize=11,leading=15,textColor=INK),
}
def para(text,x,y,width=CW,style='body',min_y=38):
 p=Paragraph(text,styles[style]); aw,ah=p.wrap(width,1000)
 assert y-ah>=min_y, (text[:70],y,ah,min_y)
 p.drawOn(c,x,y-ah); return y-ah

def txt(text,x,y,size=10,bold=False,color=INK):
 c.setFillColor(color);c.setFont('Helvetica-Bold' if bold else 'Helvetica',size);c.drawString(x,y,str(text))
def line(x,y,x2,y2,gray=LINE):
 c.setStrokeColor(gray);c.setLineWidth(.6);c.line(x,y,x2,y2)
def checkbox(x,y,label,size=10):
 c.setStrokeColor(INK);c.setLineWidth(.7);c.rect(x,y-2,9,9,fill=0);txt(label,x+16,y,size)
def box(x,y,w,h,title=None,cut=False):
 c.setStrokeColor(LINE);c.setLineWidth(.7)
 if cut:c.setDash(4,3)
 c.roundRect(x,y,w,h,5,fill=0,stroke=1);c.setDash()
 if title:
  c.setFillColor(LIGHT);c.rect(x+1,y+h-30,w-2,29,fill=1,stroke=0);txt(title,x+13,y+h-20,9,True)
 if cut:txt('CUT',x+w-30,y+h+4,7,color=GRAY)
def header(n,title,subtitle,audience):
 txt('MONEY RUN / PAPER PROTOTYPE',M,H-35,9,True)
 c.setFont('Helvetica',8);c.setFillColor(GRAY);c.drawRightString(W-M,H-35,audience.upper())
 txt(title,M,H-65,23,True)
 para(subtitle,M,H-77,CW,'small')
 line(M,34,W-M,34);txt('Print at 100% / Actual size - US Letter - single-sided',M,22,7.5,color=GRAY)
 c.drawRightString(W-M,22,f'{n} / 7')
def finish():c.showPage()
def money(v):return f'${v/100:,.2f}' if v%100 else f'${v/100:,.0f}'
def row(state,rate=4):return next(r for r in DATA['rows'] if r['state']==state and r['rate']==rate)
def table(data,x,top,widths,row_heights=None,header=True):
 wrapped=[[Paragraph(str(v),styles['small'] if i==0 and header else styles['body']) for v in r]for i,r in enumerate(data)]
 t=Table(wrapped,colWidths=widths,rowHeights=row_heights)
 commands=[('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),9),('RIGHTPADDING',(0,0),(-1,-1),9),('TOPPADDING',(0,0),(-1,-1),8),('BOTTOMPADDING',(0,0),(-1,-1),8),('LINEBELOW',(0,0),(-1,-1),.5,LINE)]
 if header:commands += [('BACKGROUND',(0,0),(-1,0),LIGHT)]
 t.setStyle(TableStyle(commands));tw,th=t.wrap(sum(widths),1000);assert top-th>42,(top,th);t.drawOn(c,x,top-th);return top-th

def ruled(x,top,w,count,gap=24):
 for i in range(count):line(x,top-i*gap,x+w,top-i*gap)

# PAGE 1
header(1,'Print. Cut. Test.','A 10-15 minute test of job offers, moving costs, paychecks, and retirement choices.','Facilitator only')
y=H-119
y=para('What this packet tests',M,y,style='bold')-7
y=para('Can a new graduate compare job offers using take-home pay, living costs, moving overhead, and benefits - rather than salary alone?',M,y)-19
box(M,y-112,CW,112,'YOUR PRINTING PLAN')
para('<b>Participant materials:</b> pages 2-5. Cut cards on dashed borders on pages 2-4; leave the decision worksheet whole.<br/><b>Keep hidden:</b> page 6 (surprise card and answers). Use page 7 to record observations.<br/><b>Bring:</b> pen, scissors, calculator, and a phone for photos/video.',M+14,y-42,CW-28,'body',min_y=y-106)
y-=134
y=para('Run the test',M,y,style='bold')-10
steps=[('1 / Invite and ask permission','Explain that you are testing the prototype. Ask permission to record the cards and hands; avoid faces or names unless the participant agrees.'),('2 / Give the task','Hand over the profile and job cards. Say: "Choose a job and retirement contribution that fit Jordan. Think aloud and explain your reasoning."'),('3 / Let the player decide','Provide page 4 when they consider benefits. Ask them to fill page 5. Act as the computer, but do not recommend an offer or teach during the choice.'),('4 / Reveal and update','After they commit, reveal the repair card on page 6. Use the matching state/rate row to update their balances and discuss what changed.'),('5 / Debrief and revise','Ask what was unclear and what they would change. Rearrange, cross out, or relabel the paper. Record one observation and its actual resulting revision.')]
for label,desc in steps:
 y=para(label,M,y,style='bold')-3;y=para(desc,M,y,style='small')-13
para('There is no single correct job. Look for understandable reasoning and awareness of tradeoffs. Figures are generated from the game engine; costs and offers are hypothetical. Tax estimates use the game\'s fixed 2026 single-filer model.',M,91,CW,'tiny')
finish()

# PAGE 2
header(2,'Meet your player.','Give both cards to the participant. These are paper screens they can mark up.','Participant / cut cards')
box(M,326,CW,352,'SCREEN 01 / PLAYER PROFILE',True)
txt('JORDAN, 22',M+16,626,22,True)
para('You just graduated and are choosing a first full-time job. You live in California. A higher salary sounds appealing, but you want enough cash for bills and a future savings cushion.',M+16,607,CW-32)
for i,(label,value) in enumerate([('CHECKING','$5,000'),('SAVINGS','$1,500'),('CARD / LOAN DEBT','$0')]):
 x=M+16+i*167;txt(label,x,532,8,True);txt(value,x,509,18,True)
line(M+16,490,W-M-16,490)
para('<b>Your goal:</b> choose a job and a 401(k) contribution, then explain whether the choice leaves you prepared for both this month and future months.',M+16,478,CW-32)
para('<b>Commitments for this exercise</b><br/>Save $100 each month. Put $80 of regular spending on your card and pay it in full. Choose a 0%, 4%, or 6% retirement contribution. Prior retirement balances are excluded; track only new deposits.',M+16,421,CW-32)
para('Normal work hours, no wellbeing pay reduction, no repair insurance. All offers start this month; salary, costs, and matching are simulation assumptions.',M+16,352,CW-32,'tiny',min_y=330)
box(M,68,CW,238,'SCREEN 02 / WHAT HAPPENS DURING A MONTH',True)
events=[('Before day 1','Choose job and contribution; pay any moving overhead.'),('Day 1','Rent is due from checking.'),('Day 7','First half of take-home pay arrives.'),('Day 14','Food and transportation are paid.'),('Day 18','Life event: the facilitator reveals what happens.'),('Day 21','Second half of take-home pay arrives.'),('After bills','Transfer $100 to savings; pay the $80 card charge.')]
for i,(day,label) in enumerate(events):
 yy=262-i*25;txt(day,M+15,yy,9,True);para(label,M+115,yy+8,CW-132,'small',min_y=70)
finish()

# PAGE 3
header(3,'Compare the job offers.','All amounts are monthly. Take-home below assumes a 4% traditional 401(k) contribution.','Participant / cut cards')
for idx,(state,title) in enumerate([('CA','A / STAY IN CALIFORNIA'),('NV','B / MOVE TO NEVADA'),('TX','C / MOVE TO TEXAS')]):
 r=row(state);p=r['stub'];bottom=H-112-(idx+1)*186-idx*10
 box(M,bottom,CW,186,title,True)
 top=bottom+140
 for j,(lab,val)in enumerate([('GROSS SALARY',money(p['gross'])),('TAKE-HOME AT 4%',money(p['net'])),('MOVING UPFRONT',money(r['cost']))]):
  x=M+14+j*170;txt(lab,x,top,8,True);txt(val,x,top-23,18,True)
 yy=top-48
 txt(f"Rent {money(r['rent'])}  /  Food {money(r['food'])}  /  Transport {money(r['transport'])}",M+14,yy,10)
 txt(f"Total essentials: {money(r['essentials'])} per month",M+14,yy-19,10,True)
 para(f"Taxes withheld: {money(p['taxes'])}. Your 401(k): {money(p['retirement'])}; employer adds {money(p['match'])}. Extra commute: {8 if state=='CA' else 4 if state=='NV' else 8} hours/week.",M+14,yy-29,CW-28,'small',min_y=bottom+11)
para('Moving costs are paid once from checking, then savings if necessary. See page 4 for other contribution rates. Estimated wage taxes: federal + applicable state income tax, Social Security, Medicare, and California SDI. Offers and living costs are fictional.',M,79,CW,'tiny')
finish()

# PAGE 4
header(4,'Choose your benefits.','Give this screen to the player when they consider their retirement contribution.','Participant / cut screen')
box(M,212,CW,466,'SCREEN 03 / 401(k) CHOOSER',True)
para('The fictional employer matches your contribution dollar-for-dollar up to 4% of gross salary. Your contribution reduces take-home pay; matching goes to retirement, not checking. Choose one row after choosing a job.',M+14,633,CW-28)
rows=[['Job / state','You choose','Take-home','Your deposit','Employer adds']]
for state,name in [('CA','California'),('NV','Nevada'),('TX','Texas')]:
 for rate in [0,4,6]:
  p=row(state,rate)['stub'];rows.append([name,f'{rate}%',money(p['net']),money(p['retirement']),money(p['match'])])
y=table(rows,M+10,570,[108,74,110,108,112],row_heights=[34]+[27]*9)
para('Circle one row. Take-home already subtracts your retirement contribution and estimated taxes. Do not subtract the contribution a second time when building your budget.',M+14,y-19,CW-28,'small',min_y=224)
box(M,70,CW,122,'BEFORE YOU DECIDE',True)
para('What do you gain or give up by contributing more?<br/><br/>____________________________________________________________________<br/><br/>____________________________________________________________________',M+14,153,CW-28,'body',min_y=77)
finish()

# PAGE 5
header(5,'Make your decision.','Write your answers before the facilitator reveals the life event. A calculator is welcome.','Participant / worksheet')
y=H-121
for x,label in [(M,'A / California'),(M+175,'B / Nevada'),(M+350,'C / Texas')]:checkbox(x,y,label)
y-=33
txt('My 401(k):',M,y,11,True)
for x,label in [(M+115,'0%'),(M+220,'4%'),(M+325,'6%')]:checkbox(x,y,label,11)
y-=28
rows=[['This month, before surprises','My amount'],['Starting checking','$5,000'],['Minus moving overhead','________________'],['Checking left before day-1 rent','________________'],['Plus monthly take-home pay','________________'],['Minus rent + food + transport','________________'],['Minus automatic savings transfer','$100'],['Minus full card payment','$80'],['Expected end-of-month checking','________________']]
y=table(rows,M,y,[CW-176,176],row_heights=[29]+[25]*8)
para('Why does this offer fit Jordan? Include at least one cost beyond salary and one benefit or personal tradeoff.',M,360,style='bold');ruled(M,315,CW,2,24)
para('If you move: how much extra cash remains each month compared with staying, using the same contribution rate? About how long would it take to recover the moving cost?',M,266,style='body');ruled(M,209,CW,2,22)
para('AFTER THE REVEAL / update your plan',M,166,style='bold')
txt('Repair amount: __________  New checking balance: __________',M,130,11)
txt('New savings: __________  New retirement deposits: __________',M,103,11)
para('What would you change, if anything?',M,83,style='body');ruled(M,53,CW,1)
finish()

# PAGE 6
header(6,'Reveal the consequences.','Keep this page hidden until the participant commits to a job and contribution.','Facilitator only')
box(M,555,CW,123,'EVENT CARD / REVEAL AFTER THE DECISION',True)
txt('DAY 18 / A NECESSARY REPAIR',M+15,626,17,True)
para('An unexpected repair costs <b>$300</b>. Jordan has no repair insurance. Pay from checking before the second paycheck. Ask: "Can your plan absorb this? What happens to your buffer?"',M+15,608,CW-30,'body',min_y=568)
para('ANSWER KEY / balances after one complete month',M,529,style='bold')
para('Includes moving overhead, all listed living costs, the $300 repair, $100 saved, and the $80 card payment. No later story events or investment growth. Both wage deposits use the selected contribution rate.',M,509,CW,'small')
rows=[['Job / state','401(k)','Take-home','Checking ends','New retirement']]
for state,name in [('CA','California'),('NV','Nevada'),('TX','Texas')]:
 for rate in [0,4,6]:
  r=row(state,rate);rows.append([name,f'{rate}%',money(r['stub']['net']),money(r['checking']),money(r['retirement'])])
y=table(rows,M,463,[108,60,113,124,127],row_heights=[34]+[27]*9)
para('<b>Savings end at $1,600 in every row.</b> This exercise has enough starting checking to cover each move without using savings. New retirement includes both employee and employer deposits. Retirement money cannot pay rent.',M,y-16,CW,'small')
base=row('CA');a=next(o for o in DATA['offers'] if o['id']=='NV');b=next(o for o in DATA['offers'] if o['id']=='TX')
para(f'<b>At 4% contributions:</b> Nevada improves monthly cash after essentials by {money(a["surplusGain"])}; moving-cost payback is roughly {a["paybackMonths"]} months. Texas improves it by {money(b["surplusGain"])}; payback is roughly {b["paybackMonths"]} months. The identical repair cancels out in that comparison.',M,115,CW,'small')
finish()

# PAGE 7
header(7,'Capture what you learned.','Complete this during and after a real test. Leave unknown findings blank.','Facilitator / observation log')
txt('Participant code: __________    Date: __________    Duration: __________',M,669,10)
y=640
for label in ['Asked permission to record the prototype and hands','Participant distinguished salary from take-home pay','Participant considered moving costs and bill timing','Participant treated matching as retirement, not spendable cash']:
 checkbox(M,y,label);y-=24
for title,top,height in [('What did the participant do or say? Record a specific example.',528,105),('What did you change on the paper because of that observation?',408,105),('Reflection: why paper? What was easy to change? What was restricted?',288,105)]:
 box(M,top-height,CW,height,title)
 ruled(M+12,top-53,CW-24,2,24)
para('<b>Submission evidence:</b> photograph the physical layout, a close-up of a card, and a revised card. If you test with paper, record a short video showing the participant using it and you revealing an outcome. This printable packet is not evidence that a test happened.',M,162,CW,'small')
para('<b>Figure notes:</b> generated from the local Money Run engine on December 8, 2026; hypothetical jobs and living costs. Normal hours, 2026 single-filer tax estimates, no student debt or previous card balance, and no insurance. Sources: irs.gov/irb/2025-45_IRB; ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html. This is an educational simulation, not a personal tax estimate.',M,99,CW,'tiny')
finish()
c.save()
print(OUT)
