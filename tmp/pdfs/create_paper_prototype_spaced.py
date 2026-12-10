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
 'body':ParagraphStyle('body',fontName='Helvetica',fontSize=11,leading=16,textColor=INK),
 'small':ParagraphStyle('small',fontName='Helvetica',fontSize=10,leading=14,textColor=GRAY),
 'tiny':ParagraphStyle('tiny',fontName='Helvetica',fontSize=8.5,leading=11.5,textColor=GRAY),
 'bold':ParagraphStyle('bold',fontName='Helvetica-Bold',fontSize=12,leading=17,textColor=INK),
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
def box(x,y,w,h,title=None):
 c.setStrokeColor(LINE);c.setLineWidth(.7)
 c.roundRect(x,y,w,h,5,fill=0,stroke=1);c.setDash()
 if title:
  c.setFillColor(LIGHT);c.rect(x+1,y+h-30,w-2,29,fill=1,stroke=0);txt(title,x+13,y+h-20,9,True)
def header(n,title,subtitle,audience):
 txt('MONEY RUN / PAPER PROTOTYPE',M,H-35,9,True)
 c.setFont('Helvetica',8);c.setFillColor(GRAY);c.drawRightString(W-M,H-35,audience.upper())
 txt(title,M,H-65,23,True)
 para(subtitle,M,H-77,CW,'small')
 line(M,34,W-M,34);txt('US Letter - single-sided - 100% / Actual size - use each sheet whole',M,22,7.5,color=GRAY)
 c.drawRightString(W-M,22,f'{n} / 12')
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

# PAGE 1 / facilitator
header(1,'Print. Flip. Test.','A spacious, full-sheet prototype. Use one page per screen; no scissors needed.','Facilitator only')
y=673
y=para('What this packet tests',M,y,style='bold')-8
y=para('Can a new graduate compare jobs using take-home pay, living costs, moving overhead, and benefits - rather than salary alone?',M,y)-23
box(M,y-118,CW,118,'YOUR PRINTING PLAN')
para('<b>Print all 12 pages single-sided.</b> Keep each sheet intact.<br/><b>Give the participant:</b> pages 2-9. Lay job pages 4-6 side by side.<br/><b>Hold back:</b> page 10 until the surprise; page 11 is your answer key.<br/><b>Record notes:</b> page 12. Bring a pen, calculator, and phone.',M+14,y-42,CW-28,'body',min_y=y-112)
y-=140
y=para('Run a 10-15 minute test',M,y,style='bold')-10
steps=[('1 / Invite and ask permission','Explain that you are testing the prototype. Ask permission to record the sheets and hands.'),('2 / Give the task','Use pages 2-3 to introduce Jordan. Say: "Choose a job and retirement contribution that fit Jordan. Think aloud and explain your reasoning."'),('3 / Let the player decide','Present pages 4-7. Ask the player to complete pages 8-9. Act as the computer; do not recommend an offer.'),('4 / Reveal and update','Show page 10 after the choice. Use page 11 to update the balances on page 8. Ask what the surprise changed.'),('5 / Debrief and revise','Ask what was unclear. Rearrange the sheets or write new labels on them. Record one observation and its resulting change on page 12.')]
for label,desc in steps:
 y=para(label,M,y,style='bold')-3;y=para(desc,M,y,style='small')-12
para('There is no single correct job. Look for understandable reasoning and awareness of tradeoffs. Figures come from the game engine; offers and costs are hypothetical. Taxes use the game\'s fixed 2026 single-filer estimates.',M,89,CW,'tiny')
finish()

# PAGE 2 / player profile
header(2,'Meet your player.','SCREEN 01 / Keep this sheet visible throughout the activity.','Participant')
box(M,76,CW,595,'PLAYER PROFILE')
txt('JORDAN, 22',M+20,618,29,True)
para('You just graduated and are choosing a first full-time job. You live in California. A higher salary sounds appealing, but you want enough cash for bills and a future savings cushion.',M+20,590,CW-40)
for i,(label,value) in enumerate([('CHECKING','$5,000'),('SAVINGS','$1,500'),('CARD / LOAN DEBT','$0')]):
 x=M+20+i*167;txt(label,x,499,8.5,True);txt(value,x,470,24,True)
line(M+20,446,W-M-20,446)
para('Your goal',M+20,426,CW-40,'bold')
para('Choose a job and a 401(k) contribution. Explain whether the choice prepares you for both this month and future months.',M+20,399,CW-40)
para('Your commitments',M+20,341,CW-40,'bold')
para('Save $100 each month. Put $80 of regular spending on your card and pay it in full. Choose a 0%, 4%, or 6% retirement contribution. Track only new retirement deposits; prior balances are excluded.',M+20,314,CW-40)
para('What matters most to you in this choice?',M+20,230,CW-40,'bold')
ruled(M+20,193,CW-40,2,30)
para('Assume normal hours, no wellbeing pay reduction, and no repair insurance. All offers start this month. Salary, costs, and employer matching are simulation assumptions.',M+20,125,CW-40,'tiny',min_y=85)
finish()

# PAGE 3 / timeline
header(3,'Plan around your paydays.','SCREEN 02 / Follow the month from top to bottom.','Participant')
events=[('Before day 1','Choose a job and contribution. Pay any moving overhead.'),('Day 1','Rent is due from checking.'),('Day 7','The first half of take-home pay arrives.'),('Day 14','Food and transportation are paid.'),('Day 18','The facilitator reveals a life event.'),('Day 21','The second half of take-home pay arrives.'),('After bills','Transfer $100 to savings and pay the $80 card charge.')]
for i,(day,label) in enumerate(events):
 top=670-i*69
 box(M,top-56,CW,56)
 txt(day,M+15,top-24,11,True)
 para(label,M+129,top-13,CW-145,'body',min_y=top-53)
para('When could checking be lowest? Mark a date and explain why.',M,159,style='bold')
ruled(M,122,CW,2,28)
finish()

# PAGES 4-6 / one whole page per offer
for n,state,title in [(4,'CA','A / Stay in California'),(5,'NV','B / Move to Nevada'),(6,'TX','C / Move to Texas')]:
 header(n,title,'SCREEN 03 / Monthly amounts. Take-home assumes a 4% traditional 401(k).','Participant / job offer')
 r=row(state);p=r['stub']
 for j,(lab,val)in enumerate([('GROSS SALARY',money(p['gross'])),('TAKE-HOME AT 4%',money(p['net'])),('MOVING UPFRONT',money(r['cost']))]):
  x=M+j*178;txt(lab,x,660,8.5,True);txt(val,x,623,26,True)
 line(M,603,W-M,603)
 para('Monthly living costs',M,581,style='bold')
 table([['Expense','Amount'],['Rent',money(r['rent'])],['Food',money(r['food'])],['Transportation',money(r['transport'])],['Total essentials',money(r['essentials'])]],M,552,[340,192],row_heights=[34]+[35]*4)
 para('Pay and benefits',M,354,style='bold')
 para(f"Estimated taxes withheld: <b>{money(p['taxes'])}/month</b>.<br/>Your retirement deposit: <b>{money(p['retirement'])}</b>; employer adds <b>{money(p['match'])}</b>.<br/>Extra commute: <b>{8 if state=='CA' else 4 if state=='NV' else 8} hours/week</b>.",M,327)
 para('Moving and cash timing',M,253,style='bold')
 para('No move is needed. Keep the $5,000 starting checking balance available for this month.' if state=='CA' else f"Pay {money(r['cost'])} once, before day-1 rent. Starting checking after the move: <b>{money(r['opening'])}</b>. Moving uses checking first, then savings if needed.",M,226)
 para('What would you gain or give up with this offer?',M,160,style='bold')
 ruled(M,121,CW,2,28)
 para('See page 7 for other contribution rates. Take-home subtracts estimated taxes and your contribution. Taxes include federal and applicable state income tax, Social Security, Medicare, and California SDI. Offers and living costs are fictional.',M,70,CW,'tiny')
 finish()

# PAGE 7 / contribution choice
header(7,'Choose your benefits.','SCREEN 04 / Choose a contribution after comparing the job sheets.','Participant')
para('The fictional employer matches dollar-for-dollar up to 4% of gross salary. Your contribution reduces take-home pay. Matching goes to retirement, not checking.',M,670)
rows=[['Job / state','You choose','Take-home','Your deposit','Employer adds']]
for state,name in [('CA','California'),('NV','Nevada'),('TX','Texas')]:
 for rate in [0,4,6]:
  p=row(state,rate)['stub'];rows.append([name,f'{rate}%',money(p['net']),money(p['retirement']),money(p['match'])])
y=table(rows,M,601,[110,72,116,114,120],row_heights=[38]+[33]*9)
para('Circle one row. Take-home already subtracts your contribution and taxes; do not subtract your contribution a second time in the budget.',M,y-22,CW,'small')
para('What do you gain or give up by contributing more?',M,171,style='bold')
ruled(M,130,CW,3,27)
finish()

# PAGE 8 / money worksheet
header(8,'Build this month\'s budget.','WORKSHEET 01 / Complete the forecast before the facilitator reveals the life event.','Participant')
for x,label in [(M,'A / California'),(M+175,'B / Nevada'),(M+350,'C / Texas')]:checkbox(x,670,label,11)
txt('My 401(k):',M,633,12,True)
for x,label in [(M+115,'0%'),(M+220,'4%'),(M+325,'6%')]:checkbox(x,633,label,12)
rows=[['Before surprises','My amount'],['Starting checking','$5,000'],['Minus moving overhead','________________'],['Checking left before day-1 rent','________________'],['Plus monthly take-home pay','________________'],['Minus rent + food + transport','________________'],['Minus automatic savings transfer','$100'],['Minus full card payment','$80'],['Expected end-of-month checking','________________']]
y=table(rows,M,600,[CW-178,178],row_heights=[35]+[34]*8)
box(M,65,CW,191,'AFTER THE REVEAL / UPDATE YOUR BALANCES')
txt('Repair amount: ___________________',M+15,204,12)
txt('New checking balance: ___________________',M+15,165,12)
txt('New savings: ___________________',M+15,126,12)
txt('New retirement deposits (you + employer): ______________',M+15,87,11.5)
finish()

# PAGE 9 / reasoning worksheet
header(9,'Explain your decision.','WORKSHEET 02 / Explain your reasoning before seeing the surprise.','Participant')
questions=[('1 / Why does this offer fit Jordan?','Include a cost beyond salary and a benefit or personal tradeoff.',670),('2 / If you move, what changes each month?','Compare cash left after essentials with staying, using the same contribution rate. About how long would it take to recover the moving cost?',469),('3 / After the reveal, would you change anything?','Explain whether the surprise changes your choice or how you prepare.',246)]
for title,prompt,top in questions:
 para(title,M,top,style='bold');end=para(prompt,M,top-27,CW,'body');ruled(M,end-30,CW,4,27)
finish()

# PAGE 10 / standalone event
header(10,'A necessary repair.','SCREEN 05 / Keep this page hidden until the participant chooses a job and contribution.','Reveal at day 18')
box(M,350,CW,310,'DAY 18 / LIFE HAPPENS')
txt('An unexpected repair costs',M+24,583,18,True)
txt('$300',M+24,501,64,True)
para('Jordan has no repair insurance. Pay from checking before the second paycheck arrives.',M+24,458,CW-48,'body')
para('Can your plan absorb this? What happens to your buffer?',M+24,397,CW-48,'bold')
para('Talk through your response.',M,306,style='bold')
ruled(M,267,CW,5,32)
para('Update the four balances on page 8. The facilitator will use the matching job/contribution row on page 11 to check the result.',M,82,CW,'small')
finish()

# PAGE 11 / answer key
header(11,'Check the consequences.','Keep this page with the facilitator; do not reveal it before the choice.','Facilitator / answer key')
para('Balances after one complete month',M,671,style='bold')
para('Includes moving overhead, living costs, the $300 repair, $100 saved, and the $80 card payment. No later story events or investment growth.',M,642,CW,'small')
rows=[['Job / state','401(k)','Take-home','Checking ends','New retirement']]
for state,name in [('CA','California'),('NV','Nevada'),('TX','Texas')]:
 for rate in [0,4,6]:
  r=row(state,rate);rows.append([name,f'{rate}%',money(r['stub']['net']),money(r['checking']),money(r['retirement'])])
y=table(rows,M,592,[108,60,113,124,127],row_heights=[38]+[33]*9)
para('<b>Savings end at $1,600 in every row.</b> Starting checking covers every move without using savings. New retirement includes both employee and employer deposits; it cannot pay rent.',M,y-23,CW,'small')
a=next(o for o in DATA['offers'] if o['id']=='NV');b=next(o for o in DATA['offers'] if o['id']=='TX')
para(f"<b>At 4% contributions:</b> Nevada improves monthly cash after essentials by {money(a['surplusGain'])}; moving-cost payback is roughly {a['paybackMonths']} months. Texas improves it by {money(b['surplusGain'])}; payback is roughly {b['paybackMonths']} months. The identical repair cancels out in that comparison.",M,158,CW,'small')
para('Figures generated from the local Money Run engine on December 8, 2026. Hypothetical offers and costs; fixed 2026 single-filer tax estimates. Sources: irs.gov/irb/2025-45_IRB; ftb.ca.gov/about-ftb/newsroom/tax-news/2026/10.html.',M,80,CW,'tiny')
finish()

# PAGE 12 / facilitator notes
header(12,'Capture what you learned.','Complete this during and after a real test. Leave unknown findings blank.','Facilitator / observation log')
txt('Participant code: __________    Date: __________    Duration: __________',M,670,10.5)
checkbox(M,638,'Asked permission to record the sheets and hands',11)
for title,top,height,prompt in [('What did the participant do or say?',594,151,'Note a specific example about salary, take-home, moving costs, or matching.'),('What changed because of that observation?',424,151,'Describe an actual revision to wording, layout, or the information shown.'),('Reflection: why paper, and what did it make possible?',254,165,'Discuss fast edits, physical rearrangement, limitations, and what a digital prototype would make harder.')]:
 box(M,top-height,CW,height,title)
 end=para(prompt,M+13,top-43,CW-26,'small');ruled(M+13,end-26,CW-26,3,26)
para('Submission: photograph the full-sheet prototype and a revision. If testing, record the participant using the sheets and you revealing the event. Printing this packet alone does not show that a test happened.',M,82,CW,'tiny')
finish()
c.save()
print(OUT)
