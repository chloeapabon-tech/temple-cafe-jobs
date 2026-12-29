// Employer-specific public career-page adapters. No guessed publication dates.
const chobani='https://careers.chobani.com/search/?createNewAlert=false&optionsFacetsDD_customfield2=La+Colombe&optionsFacetsDD_dept=Cafe&optionsFacetsDD_location=&q=';
const seeds=[
{company:'La Colombe',url:'https://careers.chobani.com/job/Philadelphia-PT-Barista-PHL-Dilworth-PA-19019/1449173500/',title:'PT Barista | PHL | Dilworth',date:'2026-12-08'},
{company:'Blank Street',url:'https://job-boards.greenhouse.io/blankstreet/jobs/8201370003',title:'Barista | Philadelphia'},
{company:'Saxbys',url:'https://job-boards.greenhouse.io/saxbys/jobs/5259288002',title:'Team Member (TEMPLE UNIVERSITY)',coords:[39.9812,-75.1553]}
];
seeds.push({company:'La Colombe',title:'PT Barista | PHL | Rittenhouse',url:'https://careers.chobani.com/job/Philadelphia-PT-Barista-PHL-Rittenhouse-PA-19019/1429955900/',date:'2026-12-11'});
seeds.push({company:'La Colombe',title:'FT Bakery Shift Lead | PHL | Fishtown',url:'https://careers.chobani.com/job/Philadelphia-FT-Bakery-Shift-Lead-PHL-Fishtown-PA-19019/1391766200/',date:'2026-12-28'});
seeds.push({company:'La Colombe',title:'FT Baker | PHL | Fishtown',url:'https://careers.chobani.com/job/Philadelphia-FT-Baker-PHL-Fishtown-PA-19019/1397315800/',date:'2026-12-25'});
seeds.push({company:'La Colombe',title:'PT Porter | PHL | Fishtown',url:'https://careers.chobani.com/job/Philadelphia-PT-Porter-PHL-Fishtown-PA-19019/1453592800/',date:'2026-12-23'});
seeds.push({company:'Compass Group / Flik',title:'BARISTA (FULL TIME)',url:'https://careers.compass-usa.com/barista-full-time/job/C150856B82E6ACCAE31749326497A63D',date:'2026-09-30'});
seeds.push({company:'The Cheesecake Factory',title:'Dessert Finisher/Barista',url:'https://www.cakecareers.com/main/jobs/21269'});
const unescape=s=>String(s||'').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"');
function dateFrom(html){const plain=html.replace(/<[^>]*>/g,' ');const m=html.match(/<time[^>]*datetime=["']([^"']+)/i)||html.match(/(?:Date|Posted)\s*:?\s*<[^>]+>\s*([A-Z][a-z]+\s+\d{1,2},?\s+\d{4})/i);const visible=plain.match(/\bDate\s*:\s*([A-Z][a-z]+\s+\d{1,2},?\s+\d{4})/i);const v=m||visible;if(!v)return null;const n=Date.parse(v[1]);return Number.isFinite(n)?new Date(n).toISOString():null}
function coords(j){const l=Array.isArray(j.jobLocation)?j.jobLocation[0]:j.jobLocation;const lat=Number(l?.geo?.latitude),lon=Number(l?.geo?.longitude);return Number.isFinite(lat)&&Number.isFinite(lon)&&lat!==0&&lon!==0&&Math.abs(lat)<=90&&Math.abs(lon)<=180?[lat,lon]:null}
export async function employerPages(get,inspect){
 const logs=[],out=[],targets=new Map(seeds.map(s=>[s.url,s]));
 try{
 const html=await get(chobani,false);let found=0;
 for(const m of html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  const label=unescape(m[2].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim());let u;try{u=new URL(unescape(m[1]),chobani)}catch{continue}
  if(u.hostname!=='careers.chobani.com'||!u.pathname.startsWith('/job/')||!/barista|baker|bakery|cafe|café/i.test(label)||!/philadelphia|\bPHL\b/i.test(label+' '+u.pathname))continue;
  if(!targets.has(u.href)){targets.set(u.href,{company:'La Colombe',url:u.href,title:label});found++}
 }
 logs.push({source:'La Colombe employer search',ok:true,count:found,total:targets.size-1});
 }catch(e){logs.push({source:'La Colombe employer search',ok:false,error:e.message})}
 await Promise.all([...targets.values()].map(async s=>{try{
 const {html,records}=await inspect(s.url);const j=records.find(x=>/barista|baker|bakery|cafe|café|team member|dessert finisher/i.test(x.title||''));const text=unescape(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]*>/g,' ').replace(/\s+/g,' '));
 const title=String(j?.title||s.title);if(!text.toLowerCase().includes(title.toLowerCase())&&!j)throw Error('Expected job title not present');
 if(/position has been filled|job is no longer available|this job is closed/i.test(text))throw Error('Employer reports closed');
 const date=j?.datePosted||dateFrom(html)||s.date||null;const c=coords(j)||s.coords||null;
 out.push({id:s.url,title,company:s.company,location:'Philadelphia, PA',url:s.url,date:date&&Number.isFinite(Date.parse(date))?date:null,updated:j?.dateModified||null,coordinates:c,role:true,city:true,source:'Employer job page',status:'verified source listing',evidence:j?'HTTP 200 + JobPosting':'HTTP 200 + matching employer job title',description:String(j?.description||text).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').slice(0,500),checkedAt:new Date().toISOString()});
 }catch(e){logs.push({source:s.company+' · '+s.title,ok:false,error:e.message})}}));
 try{const h=await get('https://capheroasters.com/pages/careers',false);const t=unescape(h.replace(/<[^>]*>/g,' ').replace(/\s+/g,' '));logs.push({source:'Càphê Roasters careers',ok:true,count:0,total:0,note:/not hiring at the moment/i.test(t)?'Employer explicitly reports no current openings':'No individually verified listing'})}catch(e){logs.push({source:'Càphê Roasters careers',ok:false,error:e.message})}
 try{const h=await get('https://www.reanimatorcoffee.com/pages/job-application',false);const t=unescape(h.replace(/<[^>]*>/g,' ').replace(/\s+/g,' '));logs.push({source:'ReAnimator Coffee application page',ok:true,count:0,total:0,note:/may not always be hiring/i.test(t)?'General application only; no current opening verified':'No individual opening verified'})}catch(e){logs.push({source:'ReAnimator Coffee application page',ok:false,error:e.message})}
 try{const url='https://potheadscoffee.net/careers/';const h=await get(url,false);const headings=[...h.matchAll(/<h[1-6]\\b[^>]*>([\\s\\S]*?)<\\/h[1-6]>/gi)];const barista=headings.find(m=>/^Experienced Barista$/i.test(unescape(m[1].replace(/<[^>]*>/g,'').trim())));const text=unescape(h.replace(/<script\\b[^>]*>[\\s\\S]*?<\\/script>/gi,' ').replace(/<[^>]*>/g,' ').replace(/\\s+/g,' '));if(!barista||!/Current Open Jobs/i.test(text)||!/Philadelphia/i.test(text))throw Error('Current barista heading or location not found');out.push({id:url+'#barista',title:'Experienced Barista',company:'Potheads Coffee',location:'Roxborough, Philadelphia, PA',url,date:null,updated:null,coordinates:null,role:true,city:true,source:'Employer careers page',status:'verified source listing',evidence:'Employer current openings heading and matching role',description:'Employer lists an experienced barista opening in Roxborough. Publication date not supplied.',checkedAt:new Date().toISOString()});logs.push({source:'Potheads Coffee careers',ok:true,count:1,total:1,note:'Cashier/server also listed; shared page requires separate role identity handling'})}catch(e){logs.push({source:'Potheads Coffee careers',ok:false,error:e.message})}
 logs.push({source:'Employer-specific verified pages',ok:true,count:out.length,total:targets.size});return {jobs:out,logs};
}
