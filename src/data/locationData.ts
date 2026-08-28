import { CivicInterest } from '../types';

export interface CityOption {
  id: string;
  name: string;
  stateOrRegion: string;
  countryCode: string;
  popularAreas: string[];
  defaultArea: string;
  defaultStreet: string;
  portalName: string;
  portalUrl: string;
  governingBody: string;
  domain: string;
  prefix: string;
}

export interface CountryOption {
  code: string;
  name: string;
  flag: string;
  cities: CityOption[];
}

export const COUNTRIES_AND_CITIES: CountryOption[] = [
  {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    cities: [
      {
        id: 'us-sf',
        name: 'San Francisco',
        stateOrRegion: 'CA',
        countryCode: 'US',
        popularAreas: ['Civic Center / Mid-Market', 'Mission District', 'SOMA', 'Sunset District', 'Richmond', 'Castro', 'Nob Hill'],
        defaultArea: 'Civic Center / Mid-Market',
        defaultStreet: '1240 Market Street',
        portalName: 'SFGov Legistar Legislative Research Center',
        portalUrl: 'https://sfgov.legistar.com/Legislation.aspx',
        governingBody: 'San Francisco Board of Supervisors',
        domain: 'sfgov.legistar.com',
        prefix: 'SF-BOS',
      },
      {
        id: 'us-nyc',
        name: 'New York City',
        stateOrRegion: 'NY',
        countryCode: 'US',
        popularAreas: ['Lower Manhattan', 'Brooklyn Heights', 'Harlem', 'Astoria / Queens', 'Williamsburg', 'Upper West Side', 'Flushing'],
        defaultArea: 'Lower Manhattan',
        defaultStreet: '250 Broadway',
        portalName: 'NYC Council Legislative Research Center',
        portalUrl: 'https://legistar.council.nyc.gov/',
        governingBody: 'New York City Council',
        domain: 'legistar.council.nyc.gov',
        prefix: 'NYC-INT',
      },
      {
        id: 'us-atx',
        name: 'Austin',
        stateOrRegion: 'TX',
        countryCode: 'US',
        popularAreas: ['Downtown Austin', 'East Austin', 'South Congress', 'Hyde Park', 'Zilker', 'Mueller', 'Domain'],
        defaultArea: 'Downtown & East Austin',
        defaultStreet: '301 W 2nd Street',
        portalName: 'Austin City Council Meeting Agendas & Records',
        portalUrl: 'https://www.austintexas.gov/department/city-council/council-meetings',
        governingBody: 'Austin City Council',
        domain: 'austintexas.gov',
        prefix: 'ATX-ORD',
      },
      {
        id: 'us-sea',
        name: 'Seattle',
        stateOrRegion: 'WA',
        countryCode: 'US',
        popularAreas: ['Downtown & Cascade', 'Capitol Hill', 'Ballard', 'West Seattle', 'Fremont', 'Queen Anne', 'Columbia City'],
        defaultArea: 'Capitol Hill & Pike-Pine',
        defaultStreet: '600 4th Avenue',
        portalName: 'Seattle City Clerk Legislative Information Center',
        portalUrl: 'https://seattle.legistar.com/Legislation.aspx',
        governingBody: 'Seattle City Council',
        domain: 'seattle.legistar.com',
        prefix: 'SEA-CB',
      },
      {
        id: 'us-la',
        name: 'Los Angeles',
        stateOrRegion: 'CA',
        countryCode: 'US',
        popularAreas: ['Downtown Civic Center', 'Hollywood', 'Venice Beach', 'Koreatown', 'Silver Lake', 'Westwood', 'Echo Park'],
        defaultArea: 'Downtown Civic Center',
        defaultStreet: '200 N Spring Street',
        portalName: 'Los Angeles City Clerk Connect',
        portalUrl: 'https://cityclerk.lacity.org/lacityclerkconnect/',
        governingBody: 'Los Angeles City Council',
        domain: 'cityclerk.lacity.org',
        prefix: 'LA-CF',
      },
      {
        id: 'us-chi',
        name: 'Chicago',
        stateOrRegion: 'IL',
        countryCode: 'US',
        popularAreas: ['The Loop', 'West Loop', 'Lincoln Park', 'Logan Square', 'Wicker Park', 'Hyde Park', 'Pilsen'],
        defaultArea: 'The Loop & West Loop',
        defaultStreet: '121 N LaSalle Street',
        portalName: 'Chicago City Council Legislative Information',
        portalUrl: 'https://chicago.legistar.com/',
        governingBody: 'Chicago City Council',
        domain: 'chicago.legistar.com',
        prefix: 'CHI-O',
      },
      {
        id: 'us-bos',
        name: 'Boston',
        stateOrRegion: 'MA',
        countryCode: 'US',
        popularAreas: ['Back Bay', 'Beacon Hill', 'South End', 'Dorchester', 'Seaport', 'Cambridge Border', 'Allston-Brighton'],
        defaultArea: 'Back Bay & Copley',
        defaultStreet: '1 City Hall Square',
        portalName: 'Boston City Council Records & Archives',
        portalUrl: 'https://www.boston.gov/departments/city-council',
        governingBody: 'Boston City Council',
        domain: 'boston.gov',
        prefix: 'BOS-ORD',
      },
      {
        id: 'us-mia',
        name: 'Miami',
        stateOrRegion: 'FL',
        countryCode: 'US',
        popularAreas: ['Brickell', 'Wynwood Arts District', 'Downtown Miami', 'Little Havana', 'Coconut Grove', 'Edgewater', 'Design District'],
        defaultArea: 'Brickell & Financial District',
        defaultStreet: '3500 Pan American Drive',
        portalName: 'City of Miami Legislative Records Hub',
        portalUrl: 'https://miamigov.legistar.com/',
        governingBody: 'Miami City Commission',
        domain: 'miamigov.legistar.com',
        prefix: 'MIA-RES',
      },
      {
        id: 'us-den',
        name: 'Denver',
        stateOrRegion: 'CO',
        countryCode: 'US',
        popularAreas: ['Lower Downtown (LoDo)', 'Capitol Hill', 'RiNo Arts District', 'Highlands', 'Cherry Creek', 'Baker'],
        defaultArea: 'Lower Downtown (LoDo)',
        defaultStreet: '1437 Bannock Street',
        portalName: 'Denver City Council Legislative Hub',
        portalUrl: 'https://denver.legistar.com/',
        governingBody: 'Denver City Council',
        domain: 'denver.legistar.com',
        prefix: 'DEN-CB',
      },
      {
        id: 'us-dc',
        name: 'Washington, D.C.',
        stateOrRegion: 'DC',
        countryCode: 'US',
        popularAreas: ['Capitol Hill', 'Dupont Circle', 'Georgetown', 'Navy Yard', 'Adams Morgan', 'Shaw', 'NoMa'],
        defaultArea: 'Capitol Hill & Ward 6',
        defaultStreet: '1350 Pennsylvania Avenue NW',
        portalName: 'Council of the District of Columbia Legislative Information Portal',
        portalUrl: 'https://lims.dccouncil.gov/',
        governingBody: 'Council of the District of Columbia',
        domain: 'lims.dccouncil.gov',
        prefix: 'DC-B',
      }
    ]
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    flag: '🇬🇧',
    cities: [
      {
        id: 'gb-lon',
        name: 'London',
        stateOrRegion: 'Greater London',
        countryCode: 'GB',
        popularAreas: ['Westminster', 'Camden', 'Shoreditch / Hackney', 'Southwark / London Bridge', 'Islington', 'Greenwich', 'Kensington'],
        defaultArea: 'Westminster & Soho',
        defaultStreet: 'Victoria Street',
        portalName: 'London Assembly & Borough Council Records (london.gov.uk)',
        portalUrl: 'https://www.london.gov.uk/who-we-are/what-london-assembly-does',
        governingBody: 'Greater London Authority & Borough Councils',
        domain: 'london.gov.uk',
        prefix: 'LON-GLA',
      },
      {
        id: 'gb-man',
        name: 'Manchester',
        stateOrRegion: 'Greater Manchester',
        countryCode: 'GB',
        popularAreas: ['City Centre', 'Northern Quarter', 'Ancoats', 'Salford Quays', 'Didsbury', 'Chorlton', 'Castlefield'],
        defaultArea: 'Northern Quarter & Ancoats',
        defaultStreet: 'Albert Square',
        portalName: 'Manchester City Council Committee Decisions & Minutes',
        portalUrl: 'https://democracy.manchester.gov.uk/',
        governingBody: 'Manchester City Council',
        domain: 'democracy.manchester.gov.uk',
        prefix: 'MCC-DEC',
      },
      {
        id: 'gb-edi',
        name: 'Edinburgh',
        stateOrRegion: 'Scotland',
        countryCode: 'GB',
        popularAreas: ['Old Town', 'New Town', 'Leith', 'Stockbridge', 'Morningside', 'Southside', 'Haymarket'],
        defaultArea: 'Old Town & High Street',
        defaultStreet: 'City Chambers, High Street',
        portalName: 'City of Edinburgh Council Committee Papers & Webcasts',
        portalUrl: 'https://democracy.edinburgh.gov.uk/',
        governingBody: 'City of Edinburgh Council',
        domain: 'democracy.edinburgh.gov.uk',
        prefix: 'CEC-MIN',
      },
      {
        id: 'gb-bir',
        name: 'Birmingham',
        stateOrRegion: 'West Midlands',
        countryCode: 'GB',
        popularAreas: ['City Centre', 'Digbeth', 'Jewellery Quarter', 'Edgbaston', 'Moseley', 'Harborne'],
        defaultArea: 'Jewellery Quarter & Colmore',
        defaultStreet: 'Victoria Square',
        portalName: 'Birmingham City Council Committee Decisions Portal',
        portalUrl: 'https://birmingham.cmis.uk.com/birmingham/Committees.aspx',
        governingBody: 'Birmingham City Council',
        domain: 'birmingham.gov.uk',
        prefix: 'BCC-RES',
      }
    ]
  },
  {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    cities: [
      {
        id: 'ca-tor',
        name: 'Toronto',
        stateOrRegion: 'Ontario',
        countryCode: 'CA',
        popularAreas: ['Downtown Core', 'Queen West', 'Yorkville', 'Kensington Market', 'The Annex', 'Liberty Village', 'Scarborough Central'],
        defaultArea: 'Downtown Core & Bay Street',
        defaultStreet: '100 Queen Street West',
        portalName: 'City of Toronto Meeting Management Information System (TMMIS)',
        portalUrl: 'https://secure.toronto.ca/council/',
        governingBody: 'Toronto City Council',
        domain: 'toronto.ca',
        prefix: 'TOR-MM',
      },
      {
        id: 'ca-van',
        name: 'Vancouver',
        stateOrRegion: 'British Columbia',
        countryCode: 'CA',
        popularAreas: ['Downtown / Gastown', 'Kitsilano', 'Mount Pleasant', 'Yaletown', 'Commercial Drive', 'West End', 'Fairview'],
        defaultArea: 'Downtown & Gastown',
        defaultStreet: '453 West 12th Avenue',
        portalName: 'City of Vancouver Council Meetings & Agendas',
        portalUrl: 'https://council.vancouver.ca/',
        governingBody: 'Vancouver City Council',
        domain: 'vancouver.ca',
        prefix: 'VAN-RTS',
      },
      {
        id: 'ca-mtl',
        name: 'Montreal',
        stateOrRegion: 'Quebec',
        countryCode: 'CA',
        popularAreas: ['Ville-Marie (Downtown)', 'Plateau-Mont-Royal', 'Mile End', 'Griffintown', 'Old Montreal', 'Côte-des-Neiges'],
        defaultArea: 'Ville-Marie & Downtown',
        defaultStreet: '275 Rue Notre-Dame Est',
        portalName: 'Ville de Montréal Conseil Municipal Ordres du Jour',
        portalUrl: 'https://montreal.ca/conseil-municipal',
        governingBody: 'Conseil Municipal de Montréal',
        domain: 'montreal.ca',
        prefix: 'MTL-CM',
      },
      {
        id: 'ca-cgy',
        name: 'Calgary',
        stateOrRegion: 'Alberta',
        countryCode: 'CA',
        popularAreas: ['Beltline', 'Downtown West End', 'Kensington', 'Inglewood', 'Bridgeland', 'Mission'],
        defaultArea: 'Beltline & 17th Avenue',
        defaultStreet: '800 Macleod Trail SE',
        portalName: 'City of Calgary Council and Committee Agendas',
        portalUrl: 'https://www.calgary.ca/council.html',
        governingBody: 'Calgary City Council',
        domain: 'calgary.ca',
        prefix: 'CGY-CPC',
      }
    ]
  },
  {
    code: 'AU',
    name: 'Australia',
    flag: '🇦🇺',
    cities: [
      {
        id: 'au-syd',
        name: 'Sydney',
        stateOrRegion: 'New South Wales',
        countryCode: 'AU',
        popularAreas: ['CBD / Circular Quay', 'Surry Hills', 'Newtown', 'Bondi & Eastern Suburbs', 'Paddington', 'Parramatta City', 'Darlinghurst'],
        defaultArea: 'Sydney CBD & Surry Hills',
        defaultStreet: '483 George Street',
        portalName: 'City of Sydney Council Business Papers & Webcasts',
        portalUrl: 'https://cityofsydney.nsw.gov.au/council/council-meetings',
        governingBody: 'City of Sydney Council',
        domain: 'cityofsydney.nsw.gov.au',
        prefix: 'SYD-CP',
      },
      {
        id: 'au-mel',
        name: 'Melbourne',
        stateOrRegion: 'Victoria',
        countryCode: 'AU',
        popularAreas: ['Melbourne CBD', 'Fitzroy', 'Carlton', 'St Kilda', 'Southbank', 'Brunswick', 'South Yarra'],
        defaultArea: 'Melbourne CBD & Flinders',
        defaultStreet: '120 Swanston Street',
        portalName: 'City of Melbourne Council Meetings & Minutes',
        portalUrl: 'https://www.melbourne.vic.gov.au/about-council/committees-meetings/pages/committees-and-meetings.aspx',
        governingBody: 'City of Melbourne Council',
        domain: 'melbourne.vic.gov.au',
        prefix: 'MEL-DOC',
      },
      {
        id: 'au-bne',
        name: 'Brisbane',
        stateOrRegion: 'Queensland',
        countryCode: 'AU',
        popularAreas: ['Brisbane CBD', 'Fortitude Valley', 'South Bank', 'West End', 'New Farm', 'Paddington'],
        defaultArea: 'Brisbane CBD & Riverside',
        defaultStreet: '64 Adelaide Street',
        portalName: 'Brisbane City Council Minutes and Agendas',
        portalUrl: 'https://www.brisbane.qld.gov.au/about-council/council-information-and-rates/council-meetings-and-minutes',
        governingBody: 'Brisbane City Council',
        domain: 'brisbane.qld.gov.au',
        prefix: 'BCC-MIN',
      }
    ]
  },
  {
    code: 'DE',
    name: 'Germany',
    flag: '🇩🇪',
    cities: [
      {
        id: 'de-ber',
        name: 'Berlin',
        stateOrRegion: 'Berlin',
        countryCode: 'DE',
        popularAreas: ['Mitte', 'Kreuzberg', 'Friedrichshain', 'Prenzlauer Berg', 'Charlottenburg', 'Neukölln', 'Schöneberg'],
        defaultArea: 'Berlin Mitte & Alexanderplatz',
        defaultStreet: 'Rathausstraße 15',
        portalName: 'Abgeordnetenhaus von Berlin Bürger-Informationssystem',
        portalUrl: 'https://www.parlament-berlin.de/',
        governingBody: 'Abgeordnetenhaus & Bezirksamt Mitte',
        domain: 'parlament-berlin.de',
        prefix: 'BER-DS',
      },
      {
        id: 'de-muc',
        name: 'Munich',
        stateOrRegion: 'Bavaria',
        countryCode: 'DE',
        popularAreas: ['Altstadt-Lehel', 'Schwabing', 'Maxvorstadt', 'Haidhausen', 'Glockenbachviertel', 'Sendling'],
        defaultArea: 'Altstadt & Maxvorstadt',
        defaultStreet: 'Marienplatz 8',
        portalName: 'Rathaus Umschau & Stadtrat München Informationssystem (RIS)',
        portalUrl: 'https://risi.muenchen.de/risi/',
        governingBody: 'Münchner Stadtrat',
        domain: 'muenchen.de',
        prefix: 'MUC-SR',
      },
      {
        id: 'de-ham',
        name: 'Hamburg',
        stateOrRegion: 'Hamburg',
        countryCode: 'DE',
        popularAreas: ['Hamburg-Mitte', 'Altona', 'St. Pauli', 'HafenCity', 'Eimsbüttel', 'Winterhude', 'Sternschanze'],
        defaultArea: 'HafenCity & St. Pauli',
        defaultStreet: 'Rathausmarkt 1',
        portalName: 'Hamburgische Bürgerschaft Parlamentsdatenbank',
        portalUrl: 'https://www.buergerschaft-hh.de/parldok/',
        governingBody: 'Hamburgische Bürgerschaft & Bezirksversammlung',
        domain: 'buergerschaft-hh.de',
        prefix: 'HH-DS',
      }
    ]
  },
  {
    code: 'FR',
    name: 'France',
    flag: '🇫🇷',
    cities: [
      {
        id: 'fr-par',
        name: 'Paris',
        stateOrRegion: 'Île-de-France',
        countryCode: 'FR',
        popularAreas: ['1er-4e Arr. (Le Marais / Châtelet)', '5e-6e Arr. (Quartier Latin)', '11e Arr. (Bastille / Oberkampf)', '18e Arr. (Montmartre)', '17e Arr. (Batignolles)'],
        defaultArea: 'Le Marais & 4e Arrondissement',
        defaultStreet: 'Place de l’Hôtel de Ville',
        portalName: 'Conseil de Paris Délibérations & Séances Publiques',
        portalUrl: 'https://www.paris.fr/pages/le-conseil-de-paris-2394',
        governingBody: 'Conseil de Paris',
        domain: 'paris.fr',
        prefix: 'PAR-DELIB',
      },
      {
        id: 'fr-lyo',
        name: 'Lyon',
        stateOrRegion: 'Auvergne-Rhône-Alpes',
        countryCode: 'FR',
        popularAreas: ['Presqu’île (1er & 2e)', 'Croix-Rousse (4e)', 'Vieux Lyon (5e)', 'Part-Dieu (3e)', 'Confluence'],
        defaultArea: 'Presqu’île & Terreaux',
        defaultStreet: 'Place de la Comédie',
        portalName: 'Ville de Lyon Délibérations du Conseil Municipal',
        portalUrl: 'https://www.lyon.fr/conseil-municipal',
        governingBody: 'Conseil Municipal de Lyon',
        domain: 'lyon.fr',
        prefix: 'LYO-CM',
      }
    ]
  },
  {
    code: 'JP',
    name: 'Japan',
    flag: '🇯🇵',
    cities: [
      {
        id: 'jp-tyo',
        name: 'Tokyo',
        stateOrRegion: 'Tokyo Metropolis',
        countryCode: 'JP',
        popularAreas: ['Shinjuku Ward', 'Shibuya Ward', 'Chiyoda (Marunouchi / Kasumigaseki)', 'Minato (Roppongi / Akasaka)', 'Chuo (Ginza / Nihonbashi)', 'Setagaya'],
        defaultArea: 'Shinjuku & Shibuya District',
        defaultStreet: '2-8-1 Nishi-Shinjuku',
        portalName: 'Tokyo Metropolitan Assembly Minutes & Records (gikai.metro.tokyo.lg.jp)',
        portalUrl: 'https://www.gikai.metro.tokyo.lg.jp/',
        governingBody: 'Tokyo Metropolitan Assembly & Special Wards',
        domain: 'gikai.metro.tokyo.lg.jp',
        prefix: 'TYO-ORD',
      },
      {
        id: 'jp-osa',
        name: 'Osaka',
        stateOrRegion: 'Osaka Prefecture',
        countryCode: 'JP',
        popularAreas: ['Kita Ward (Umeda)', 'Chuo Ward (Namba / Shinsaibashi)', 'Tennoji', 'Yodogawa', 'Nishi Ward'],
        defaultArea: 'Kita Ward & Umeda',
        defaultStreet: '1-3-20 Nakanoshima',
        portalName: 'Osaka City Council Minutes & Decisions Database',
        portalUrl: 'https://www.city.osaka.lg.jp/shikai/',
        governingBody: 'Osaka City Council',
        domain: 'city.osaka.lg.jp',
        prefix: 'OSA-RES',
      }
    ]
  },
  {
    code: 'SG',
    name: 'Singapore',
    flag: '🇸🇬',
    cities: [
      {
        id: 'sg-sgp',
        name: 'Singapore',
        stateOrRegion: 'Singapore',
        countryCode: 'SG',
        popularAreas: ['Downtown Core / Marina Bay', 'Tanjong Pagar', 'Orchard & River Valley', 'Jurong East', 'Tampines', 'Toa Payoh', 'Woodlands'],
        defaultArea: 'Downtown Core & Marina Bay',
        defaultStreet: '1 Parliament Place',
        portalName: 'Singapore Parliament Official Reports & Town Council Gazettes',
        portalUrl: 'https://www.parliament.gov.sg/',
        governingBody: 'Parliament of Singapore & Municipal Town Councils',
        domain: 'parliament.gov.sg',
        prefix: 'SG-ACT',
      }
    ]
  },
  {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    cities: [
      {
        id: 'in-mum',
        name: 'Mumbai',
        stateOrRegion: 'Maharashtra',
        countryCode: 'IN',
        popularAreas: ['South Mumbai / Fort', 'Bandra West & Kurla', 'Andheri West', 'Powai', 'Dadar', 'Juhu'],
        defaultArea: 'Bandra & South Mumbai',
        defaultStreet: 'Mahapalika Marg, Fort',
        portalName: 'Brihanmumbai Municipal Corporation (BMC) Citizen Portal',
        portalUrl: 'https://www.mcgm.gov.in/',
        governingBody: 'Brihanmumbai Municipal Corporation (BMC)',
        domain: 'mcgm.gov.in',
        prefix: 'BMC-RES',
      },
      {
        id: 'in-del',
        name: 'New Delhi',
        stateOrRegion: 'Delhi NCR',
        countryCode: 'IN',
        popularAreas: ['Central Delhi / Connaught Place', 'South Delhi (Hauz Khas / Saket)', 'Dwarka', 'Rohini', 'Chanakyapuri'],
        defaultArea: 'Central Delhi & Connaught Place',
        defaultStreet: 'Civic Centre, Minto Road',
        portalName: 'Municipal Corporation of Delhi (MCD) Public Records',
        portalUrl: 'https://mcdonline.nic.in/',
        governingBody: 'Municipal Corporation of Delhi (MCD)',
        domain: 'mcdonline.nic.in',
        prefix: 'MCD-ORD',
      },
      {
        id: 'in-blr',
        name: 'Bengaluru',
        stateOrRegion: 'Karnataka',
        countryCode: 'IN',
        popularAreas: ['Indiranagar', 'Koramangala', 'Whitefield', 'HSR Layout', 'MG Road / CBD', 'Jayanagar', 'Electronic City'],
        defaultArea: 'Indiranagar & Koramangala',
        defaultStreet: 'NR Square, Corporation Building',
        portalName: 'Bruhat Bengaluru Mahanagara Palike (BBMP) Public Portal',
        portalUrl: 'https://bbmp.gov.in/',
        governingBody: 'Bruhat Bengaluru Mahanagara Palike (BBMP)',
        domain: 'bbmp.gov.in',
        prefix: 'BBMP-ACT',
      }
    ]
  },
  {
    code: 'BR',
    name: 'Brazil',
    flag: '🇧🇷',
    cities: [
      {
        id: 'br-sao',
        name: 'São Paulo',
        stateOrRegion: 'São Paulo',
        countryCode: 'BR',
        popularAreas: ['Centro Histórico', 'Avenida Paulista', 'Pinheiros', 'Vila Madalena', 'Itaim Bibi', 'Moema', 'Jardins'],
        defaultArea: 'Paulista & Pinheiros',
        defaultStreet: 'Viaduto do Chá, 15',
        portalName: 'Câmara Municipal de São Paulo Diário Oficial & Projetos',
        portalUrl: 'https://www.saopaulo.sp.leg.br/',
        governingBody: 'Câmara Municipal de São Paulo',
        domain: 'saopaulo.sp.leg.br',
        prefix: 'CMSP-PL',
      },
      {
        id: 'br-rio',
        name: 'Rio de Janeiro',
        stateOrRegion: 'Rio de Janeiro',
        countryCode: 'BR',
        popularAreas: ['Copacabana', 'Ipanema', 'Centro / Lapa', 'Botafogo', 'Barra da Tijuca', 'Leblon', 'Flamengo'],
        defaultArea: 'Centro & Botafogo',
        defaultStreet: 'Praça Floriano, Cinelândia',
        portalName: 'Câmara Municipal do Rio de Janeiro Diário da Câmara',
        portalUrl: 'https://www.camara.rio/',
        governingBody: 'Câmara Municipal do Rio de Janeiro',
        domain: 'camara.rio',
        prefix: 'CMRJ-PL',
      }
    ]
  },
  {
    code: 'PK',
    name: 'Pakistan',
    flag: '🇵🇰',
    cities: [
      {
        id: 'pk-lhr',
        name: 'Lahore',
        stateOrRegion: 'Punjab',
        countryCode: 'PK',
        popularAreas: ['Niaz Beg / Thokar Niaz Baig', 'Gulberg', 'Model Town', 'DHA Lahore', 'Johar Town', 'Mall Road & Civic Center', 'Anarkali & Walled City'],
        defaultArea: 'Niaz Beg & Thokar Niaz Baig',
        defaultStreet: 'Multan Road / Main Bazaar, Niaz Beg',
        portalName: 'Local Government & Community Development Department Punjab (LG&CDD)',
        portalUrl: 'https://lgcd.punjab.gov.pk',
        governingBody: 'Metropolitan Corporation Lahore (MCL) & Punjab Local Government Board',
        domain: 'lgcd.punjab.gov.pk',
        prefix: 'MCL-PLGA',
      },
      {
        id: 'pk-isb',
        name: 'Islamabad',
        stateOrRegion: 'Islamabad Capital Territory',
        countryCode: 'PK',
        popularAreas: ['Sector F-6 / Super Market', 'Sector F-7 / Jinnah Super', 'Sector G-9 / Karachi Company', 'Blue Area', 'Sector F-10', 'Sector I-8'],
        defaultArea: 'Blue Area & Sector F-6',
        defaultStreet: 'Jinnah Avenue, Blue Area',
        portalName: 'Capital Development Authority (CDA) & Municipal Administration',
        portalUrl: 'https://www.cda.gov.pk',
        governingBody: 'Capital Development Authority (CDA) & Metropolitan Corporation Islamabad',
        domain: 'cda.gov.pk',
        prefix: 'CDA-ORD',
      },
      {
        id: 'pk-khi',
        name: 'Karachi',
        stateOrRegion: 'Sindh',
        countryCode: 'PK',
        popularAreas: ['Saddar / Civic Centre', 'Clifton & Defence (DHA)', 'Gulshan-e-Iqbal', 'North Nazimabad', 'PECHS', 'Korangi'],
        defaultArea: 'Saddar & Civic Centre',
        defaultStreet: 'M.A. Jinnah Road, Saddar',
        portalName: 'Local Government Department Government of Sindh & KMC',
        portalUrl: 'https://sindh.gov.pk',
        governingBody: 'Karachi Metropolitan Corporation (KMC) & Sindh Local Government',
        domain: 'sindh.gov.pk',
        prefix: 'KMC-RES',
      },
      {
        id: 'pk-rwp',
        name: 'Rawalpindi',
        stateOrRegion: 'Punjab',
        countryCode: 'PK',
        popularAreas: ['Saddar Rawalpindi', 'Satellite Town', 'Bahria Town', 'Murree Road / Raja Bazaar', 'Chaklala'],
        defaultArea: 'Saddar & Murree Road',
        defaultStreet: 'Liaquat Road / Murree Road',
        portalName: 'Rawalpindi Municipal Corporation & Punjab LGCDD',
        portalUrl: 'https://lgcd.punjab.gov.pk',
        governingBody: 'Rawalpindi Municipal Corporation (RMC)',
        domain: 'lgcd.punjab.gov.pk',
        prefix: 'RMC-ORD',
      }
    ]
  }
];

export function getCountryFlag(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

const CUSTOM_CITIES_STORAGE_KEY = 'civicpulse_custom_cities_v1';

export function loadCustomCitiesFromStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(CUSTOM_CITIES_STORAGE_KEY);
    if (!raw) return;
    const list = JSON.parse(raw) as { countryCode: string; countryName: string; city: CityOption }[];
    for (const item of list) {
      registerDetectedLocationInternal(item.countryCode, item.countryName, item.city, false);
    }
  } catch (e) {
    console.warn('Failed to load custom cities from storage:', e);
  }
}

function saveCustomCitiesToStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    const customList: { countryCode: string; countryName: string; city: CityOption }[] = [];
    for (const country of COUNTRIES_AND_CITIES) {
      for (const city of country.cities) {
        if (city.id.startsWith('geo-') || city.id.startsWith('custom-')) {
          customList.push({
            countryCode: country.code,
            countryName: country.name,
            city,
          });
        }
      }
    }
    localStorage.setItem(CUSTOM_CITIES_STORAGE_KEY, JSON.stringify(customList));
  } catch (e) {
    console.warn('Failed to save custom cities to storage:', e);
  }
}

function registerDetectedLocationInternal(
  countryCode: string,
  countryName: string,
  cityData: CityOption,
  persist = true
): { country: CountryOption; city: CityOption } {
  const normCode = (countryCode || 'US').toUpperCase();
  let country = COUNTRIES_AND_CITIES.find((c) => c.code === normCode);

  if (!country) {
    country = {
      code: normCode,
      name: countryName || normCode,
      flag: getCountryFlag(normCode),
      cities: [],
    };
    COUNTRIES_AND_CITIES.push(country);
  }

  // Check if city already exists in country
  const existingIndex = country.cities.findIndex(
    (c) =>
      c.id === cityData.id ||
      c.name.toLowerCase().trim() === cityData.name.toLowerCase().trim()
  );

  if (existingIndex >= 0) {
    // Merge / update existing city
    const existing = country.cities[existingIndex];
    const merged: CityOption = {
      ...existing,
      ...cityData,
      popularAreas: Array.from(
        new Set([...(existing.popularAreas || []), ...(cityData.popularAreas || [])])
      ),
    };
    country.cities[existingIndex] = merged;
    if (persist) saveCustomCitiesToStorage();
    return { country, city: merged };
  } else {
    // Prepend so the newly detected location appears right at the top of the municipality dropdown
    country.cities.unshift(cityData);
    if (persist) saveCustomCitiesToStorage();
    return { country, city: cityData };
  }
}

export function registerDetectedLocation(info: {
  countryCode?: string;
  countryName?: string;
  cityName: string;
  stateOrRegion?: string;
  neighborhood?: string;
  street?: string;
  portalName?: string;
  portalUrl?: string;
  governingBody?: string;
  domain?: string;
  prefix?: string;
}): { country: CountryOption; city: CityOption } {
  const normCountryCode = (info.countryCode || 'US').toUpperCase();
  const rawCityName = (info.cityName || 'Local City').trim();
  const safeCityId = `geo-${normCountryCode.toLowerCase()}-${rawCityName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  const stateOrRegion = info.stateOrRegion || '';
  const defaultArea = info.neighborhood || 'Central District';
  const defaultStreet = info.street || `${defaultArea}, ${rawCityName}`;

  const cleanPrefix = info.prefix || `${rawCityName.slice(0, 3).toUpperCase()}-ORD`;
  const cleanBody = info.governingBody || `${rawCityName} City Council & Municipal Commission`;
  const cleanPortal = info.portalName || `${rawCityName} Official Transparency Portal`;
  const cleanDomain = info.domain || `${rawCityName.toLowerCase().replace(/[^a-z0-9]/g, '')}.gov`;
  const cleanUrl = info.portalUrl || `https://${cleanDomain}`;

  const popularAreas = info.neighborhood ? [info.neighborhood] : ['Downtown', 'Central District'];

  const cityObj: CityOption = {
    id: safeCityId,
    name: rawCityName,
    stateOrRegion,
    countryCode: normCountryCode,
    popularAreas,
    defaultArea,
    defaultStreet,
    portalName: cleanPortal,
    portalUrl: cleanUrl,
    governingBody: cleanBody,
    domain: cleanDomain,
    prefix: cleanPrefix,
  };

  return registerDetectedLocationInternal(
    normCountryCode,
    info.countryName || normCountryCode,
    cityObj,
    true
  );
}

export function findCityById(cityId: string): CityOption | undefined {
  for (const country of COUNTRIES_AND_CITIES) {
    const found = country.cities.find((c) => c.id === cityId);
    if (found) return found;
  }
  return undefined;
}

export function findCountryByCode(countryCode: string): CountryOption | undefined {
  return COUNTRIES_AND_CITIES.find((c) => c.code === (countryCode || '').toUpperCase());
}

export function getAllCountries(): CountryOption[] {
  return COUNTRIES_AND_CITIES;
}

/**
 * Returns neighboring or alternate covered jurisdictions within the same country or nearby
 */
export function getNeighboringJurisdictions(countryCode: string, currentCityId?: string): CityOption[] {
  const country = findCountryByCode(countryCode) || COUNTRIES_AND_CITIES[0];
  return country.cities.filter((c) => c.id !== currentCityId && !c.id.startsWith('custom-'));
}

/**
 * Checks if a city has standard pre-indexed official municipal data coverage in CivicSignal
 */
export function isCityDirectlyCovered(cityName: string, countryCode?: string): boolean {
  if (!cityName) return true;
  const norm = cityName.toLowerCase().trim();
  const country = countryCode ? findCountryByCode(countryCode) : null;
  const searchPool = country ? country.cities : COUNTRIES_AND_CITIES.flatMap((c) => c.cities);

  return searchPool.some(
    (c) =>
      !c.id.startsWith('geo-') &&
      !c.id.startsWith('custom-') &&
      (c.name.toLowerCase() === norm ||
        c.name.toLowerCase().includes(norm) ||
        norm.includes(c.name.toLowerCase()))
  );
}

