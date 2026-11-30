// Common English words, for telling a site's own names (a brand, a product, a person, a place)
// from ordinary vocabulary. A word on this list, or an inflection of one, is never treated as a
// name on its own. The list is hand-made: function words, everyday nouns, verbs and adjectives,
// and the words websites use for navigation and calls to action.

const LIST = `
a able about above absolute accept access account across act action active activity actual actually ad add
added address admin adult advance advanced advice affair affect after afternoon again against age agency agent
ago agree ahead aid aim air alert alive all allow almost alone along already also alternative although always
am among amount an analysis and animal annual another answer any anyone anything anyway anywhere app appear
apply approach april archive area argue arm around arrive art article artist as ask asset assist at attack
attempt attend attention audience audio august author auto available average avoid award aware away back
background bad bag balance ball band bank bar base basic basis be beach bear beat beautiful because become bed
been before begin behind being believe below benefit best better between beyond big bill bit black blank block
blog blue board boat body book border born both bottom box boy brand break bridge brief bright bring broad
brother brown browse budget build building business busy but buy by call calm camera campaign can cancel
capital car card care career careers carry case cash catch category cause cell center central century certain
chair challenge chance change channel chapter character charge chart chat cheap check chief child choice choose
church circle citizen city civil claim class classic clean clear click client climate close cloud club coach
coast code coffee cold collect collection college color column come comment commercial common community company
compare complete computer concern condition conference connect consider contact contain content contest continue
contract control cook cool copy core corner cost could council count country county couple course court cover
create creative credit crime crisis critical cross crowd culture cup current custom customer cut cycle daily
damage dark data date daughter day dead deal dear death debate december decide decision deep default defense
degree deliver demand department design detail develop development device die difference different digital
dinner direct direction director discover discuss disease display distance district do doctor document dog door
double down download draft draw dream dress drink drive drop due during each early earn earth east easy eat
economy edge edit edition editor education effect effort eight either election electric else email employee end
energy engine enjoy enough enter entire environment equal error especially essay estate even evening event ever
every everyone everything evidence exactly example excellent exchange executive exist expect experience expert
explain explore express extra eye face fact factor fail fair fall family famous fan far farm fashion fast father
fear feature february federal fee feel female few field fight figure file fill film final finally finance find
fine finish fire firm first fish fit five fix flat flight floor focus follow food foot for force foreign forest
form former forward found four free fresh friday friend from front full fun fund future gallery game gap garden
gas gather general generation get gift girl give glass global go goal gold good government grand great green
ground group grow growth guard guess guest guide hair half hall hand hang happen happy hard have he head health
hear heart heat heavy help her here herself high him himself his history hit hold holiday home hope hospital
host hot hotel hour house how however huge human hundred i idea identify if image imagine impact important
improve in include income increase independent index indeed industry info information inside insight instead
interest international interview into investment involve island issue it item its itself january job join joint
journey judge july jump june just justice keep key kid kill kind kitchen know knowledge lab labor lack lady land
language large last late later latest launch law lawyer lay lead leader learn least leave left legal less let
letter level library life light like limit line link list listen little live local location long look lose loss
lot love low lunch machine magazine main maintain major make male man manage manager many map march mark market
marriage match material matter may maybe me mean measure media medical meet meeting member memory mention menu
message method middle might mile military million mind minute miss mission model modern moment monday money
month more morning most mother motion move movie much music must my myself name nation national natural nature
near nearly necessary need network never new news newsletter next nice night nine no none nor north not note
nothing notice november now number object occur october of off offer office officer official often oil ok okay
old on once one online only onto open operation opportunity option or order organization other others our out
outside over own owner page paint pair paper parent park part partner party pass past path patient pattern pay
peace people per percent perfect perform perhaps period person personal phone photo pick picture piece place
plan plant platform play player please plus podcast point police policy political politics poor popular
population position positive possible post power practice prepare present president press pressure pretty
prevent price print private privacy problem process produce product production professional program project
property protect prove provide public pull purpose push put quality question quick quickly quiet quite race
radio raise range rate rather reach read ready real reality realize really reason receive recent recently record
red reduce region register relate relationship release remain remember remove report represent republic require
research resource respond response rest result return reveal review rich right rise risk river road rock role
room rule run safe sale same saturday save say scene school science score sea search season seat second section
security see seek seem sell send senior sense series serious serve service set seven several shake share she
shoot shop short shot should show side sign signal similar simple since sing single sister sit site situation
six size skill skin small smile so social society soft software some someone something sometimes son song soon
sort sound source south space speak special specific speech spend sport sports spring staff stage stand standard
star start state statement station stay step still stock stop store story strategy street strong structure
student study stuff style subject submit subscribe success successful such sudden suggest summer sun sunday
support sure surface system table take talk task tax teach teacher team technology tell ten tend term terms
test than thank that the theater their them themselves then theory there these they thing think third this
those though thought thousand three through throughout thursday thus time tip title to today together tomorrow
tonight too tool top topic total tough tour toward town track trade traditional training travel treat tree trial
trip trouble true truth try tuesday turn tv two type under understand union unit until up upon update us use
user usually valley value various very video view village visit voice vote wait walk wall want war watch water
way we weapon wear weather web website wednesday week weekend weight welcome well west western what whatever when
where whether which while white who whole whom whose why wide wife will win wind window winter wish with within
without woman wonder word work worker world worry would write writer wrong yard yeah year yes yet you young your
yourself youth zone
accessibility accessories account accounts activities ads affiliate agenda album alerts alumni analytics
announcements apartments applications apply appointments apps archives arts assets awards banking benefits
billing bio blogs books brands breaking briefing browse calendar campaigns careers catalog categories
certification charity checkout classes classifieds clients climate collections comics comments commerce
community companies compliance conditions conferences consulting contributors cookies copyright courses coverage
crafts credits culture customers dashboard deals delivery departments design developers directory discounts
documentation donate donations downloads editorial editors education elections email employers employment
engineering entertainment environment episodes essays ethics events exhibitions explore faq faqs features
feedback finance fitness food forums foundation gaming gear gifts giving glossary governance grants guides health
help history hiring homes housing how ideas impact industries innovation insights instructions insurance
integrations investors jobs journalism kids leadership learning legal library licensing lifestyle locations
login logout marketing marketplace members membership merchandise mobile movies museum neighborhoods network
newsroom nonprofit obituaries offers opinion opportunities orders our overview partners payments people
perspectives philosophy photography photos plans podcasts policies portfolio pricing privacy products programs
projects promotions publications questions quotes ratings real recipes recruiting reports research resources
restaurants returns reviews rss sales schedule scholarships science sections security seminars services settings
shipping shopping signup sitemap solutions sponsors sports stories studio subscriptions support sustainability
teams tech terms testimonials tickets tools topics tours trading training transportation travel trending
tutorials updates values vendors videos volunteer webinars weddings wellness wholesale work workshops
january february march april may june july august september october november december
monday tuesday wednesday thursday friday saturday sunday
one two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty hundred thousand million
first second third fourth fifth last next previous new old more less most least
read more learn see view get start try find show watch listen shop buy book join sign subscribe follow share
open close back next skip load all newest oldest featured popular trending recent latest related top best
home about contact faq help support search menu login logout account cart checkout terms privacy cookie cookies
lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna
aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis
aute irure in reprehenderit voluptate velit esse cillum eu fugiat nulla pariatur
logo placeholder sample palette tokens components buttons links cards style guide heading
typography radii radius shadow shadows spacing width widths weight weights family families scale swatch swatches
component variant variants hero footer header navigation nav sidebar breadcrumb filler tile tiles grid column columns
desktop mobile tablet viewport hover focus state states section sections band bands overlay modal banner badge
`;

export const COMMON = new Set(LIST.trim().split(/\s+/));

// Whether a word, or the word it is an inflection of, is a common one.
// "Games" -> "game", "studios" -> "studio", "bodies" -> "body", "planned" -> "plan".
export function isCommon(word) {
  const w = String(word).toLowerCase().replace(/['’]s$/, "");
  if (COMMON.has(w)) return true;
  const stems = [];
  if (w.endsWith("ies")) stems.push(w.slice(0, -3) + "y");
  if (w.endsWith("es")) stems.push(w.slice(0, -2));
  if (w.endsWith("s")) stems.push(w.slice(0, -1));
  if (w.endsWith("ed")) stems.push(w.slice(0, -2), w.slice(0, -1), w.slice(0, -3));
  if (w.endsWith("ing")) stems.push(w.slice(0, -3), w.slice(0, -3) + "e", w.slice(0, -4));
  if (w.endsWith("er")) stems.push(w.slice(0, -2), w.slice(0, -1));
  if (w.endsWith("ers")) stems.push(w.slice(0, -3), w.slice(0, -2));
  if (w.endsWith("ly")) stems.push(w.slice(0, -2));
  return stems.some((s) => s.length >= 2 && COMMON.has(s));
}
