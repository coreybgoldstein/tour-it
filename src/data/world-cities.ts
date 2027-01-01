// Cities and airports outside the US, biggest cities first. Made by
// src/scripts/build-world-places.mjs from GeoNames (CC BY 4.0) and OurAirports.
export const COUNTRIES: Record<string, string> = {"AE":"UAE","AF":"Afghanistan","AL":"Albania","AM":"Armenia","AO":"Angola","AR":"Argentina","AT":"Austria","AU":"Australia","AZ":"Azerbaijan","BA":"Bosnia & Herzegovina","BB":"Barbados","BD":"Bangladesh","BE":"Belgium","BF":"Burkina Faso","BG":"Bulgaria","BI":"Burundi","BJ":"Benin","BO":"Bolivia","BR":"Brazil","BS":"Bahamas","BY":"Belarus","CA":"Canada","CD":"DR Congo","CF":"Central African Republic","CG":"Congo - Brazzaville","CH":"Switzerland","CI":"Ivory Coast","CL":"Chile","CM":"Cameroon","CN":"China","CO":"Colombia","CR":"Costa Rica","CU":"Cuba","CZ":"Czechia","DE":"Germany","DJ":"Djibouti","DK":"Denmark","DO":"Dominican Republic","DZ":"Algeria","EC":"Ecuador","EE":"Estonia","EG":"Egypt","ER":"Eritrea","ES":"Spain","ET":"Ethiopia","FI":"Finland","FR":"France","GA":"Gabon","GB":"UK","GE":"Georgia","GH":"Ghana","GM":"Gambia","GN":"Guinea","GR":"Greece","GT":"Guatemala","GW":"Guinea-Bissau","HK":"Hong Kong","HN":"Honduras","HR":"Croatia","HT":"Haiti","HU":"Hungary","ID":"Indonesia","IE":"Ireland","IL":"Israel","IN":"India","IQ":"Iraq","IR":"Iran","IS":"Iceland","IT":"Italy","JM":"Jamaica","JO":"Jordan","JP":"Japan","KE":"Kenya","KG":"Kyrgyzstan","KH":"Cambodia","KP":"North Korea","KR":"South Korea","KW":"Kuwait","KZ":"Kazakhstan","LB":"Lebanon","LK":"Sri Lanka","LR":"Liberia","LT":"Lithuania","LU":"Luxembourg","LV":"Latvia","LY":"Libya","MA":"Morocco","MD":"Moldova","MG":"Madagascar","MK":"North Macedonia","ML":"Mali","MM":"Myanmar","MN":"Mongolia","MO":"Macao SAR China","MR":"Mauritania","MW":"Malawi","MX":"Mexico","MY":"Malaysia","MZ":"Mozambique","NA":"Namibia","NE":"Niger","NG":"Nigeria","NI":"Nicaragua","NL":"Netherlands","NO":"Norway","NP":"Nepal","NZ":"New Zealand","OM":"Oman","PA":"Panama","PE":"Peru","PG":"Papua New Guinea","PH":"Philippines","PK":"Pakistan","PL":"Poland","PT":"Portugal","PY":"Paraguay","QA":"Qatar","RO":"Romania","RS":"Serbia","RU":"Russia","RW":"Rwanda","SA":"Saudi Arabia","SD":"Sudan","SE":"Sweden","SG":"Singapore","SI":"Slovenia","SK":"Slovakia","SL":"Sierra Leone","SN":"Senegal","SO":"Somalia","SS":"South Sudan","SV":"El Salvador","SY":"Syria","TD":"Chad","TG":"Togo","TH":"Thailand","TJ":"Tajikistan","TM":"Turkmenistan","TN":"Tunisia","TR":"Turkey","TT":"Trinidad & Tobago","TW":"Taiwan","TZ":"Tanzania","UG":"Uganda","UY":"Uruguay","UZ":"Uzbekistan","VE":"Venezuela","VN":"Vietnam","XK":"Kosovo","YE":"Yemen","ZA":"South Africa","ZM":"Zambia","ZW":"Zimbabwe"};
/** "name|country|lat|lng|airports, best first" */
export const WORLD_CITIES = `Shanghai|CN|31.22|121.46|PVG
Istanbul|TR|41.01|28.95|IST,SAW
Buenos Aires|AR|-34.61|-58.38|EZE
Mumbai|IN|19.07|72.88|BOM
Mexico City|MX|19.43|-99.13|MEX
Beijing|CN|39.91|116.40|PEK
Karachi|PK|24.86|67.01|KHI
Tianjin|CN|39.14|117.18|TSN,PEK
Guangzhou|CN|23.12|113.25|CAN
Delhi|IN|28.65|77.23|DEL
Moscow|RU|55.75|37.62|VKO
Shenzhen|CN|22.55|114.07|SZX,CAN
Dhaka|BD|23.71|90.41|DAC
Seoul|KR|37.57|126.98|ICN
São Paulo|BR|-23.55|-46.64|GRU
Wuhan|CN|30.58|114.27|WUH
Lagos|NG|6.45|3.39|LOS
Jakarta|ID|-6.21|106.85|CGK
Tokyo|JP|35.69|139.69|HND,NRT
Dongguan|CN|23.02|113.75|CAN
Taipei|TW|25.05|121.53|TPE
Kinshasa|CD|-4.33|15.31|FIH
Lima|PE|-12.04|-77.03|LIM
Cairo|EG|30.06|31.25|CAI
Bogotá|CO|4.61|-74.08|BOG
London|GB|51.51|-0.13|LHR,LGW,STN
Chongqing|CN|29.56|106.55|CKG
Chengdu|CN|30.67|104.07|CTU
Baghdad|IQ|33.34|44.40|BGW
Nanjing|CN|32.06|118.78|NKG
Tehran|IR|35.69|51.42|THR
Nanchong|CN|30.80|106.08|LZG
Hong Kong|HK|22.28|114.17|HKG
Xi’an|CN|34.26|108.93|XIY
Lahore|PK|31.56|74.35|LHE
Shenyang|CN|41.79|123.43|SHE
Hangzhou|CN|30.29|120.16|HGH,PVG
Rio de Janeiro|BR|-22.91|-43.18|GIG
Harbin|CN|45.75|126.65|HRB
Tai’an|CN|36.19|117.12|TNA
Suzhou|CN|31.30|120.60|WUX,PVG
Shantou|CN|23.37|116.71|SWA
Bangkok|TH|13.75|100.50|BKK
Bengaluru|IN|12.97|77.59|BLR
Saint Petersburg|RU|59.94|30.31|LED
Santiago|CL|-33.46|-70.65|SCL
Kolkata|IN|22.56|88.36|CCU
Sydney|AU|-33.87|151.21|SYD
Yangon|MM|16.81|96.16|RGN
Jinan|CN|36.67|117.00|TNA
Chennai|IN|13.09|80.28|MAA
Zhengzhou|CN|34.76|113.65|CGO
Melbourne|AU|-37.81|144.96|MEL
Riyadh|SA|24.69|46.72|RUH
Changchun|CN|43.88|125.32|CGQ
Dalian|CN|38.91|121.60|DLC
Chittagong|BD|22.34|91.83|CGP
Kunming|CN|25.04|102.72|KMG
Alexandria|EG|31.20|29.92|HBE,CAI
Ahmedabad|IN|23.03|72.59|AMD
Qingdao|CN|36.06|120.38|TAO
Busan|KR|35.10|129.03|PUS
Abidjan|CI|5.35|-4.00|ABJ
Kano|NG|12.00|8.52|KAN
Foshan|CN|23.03|113.13|CAN
Hyderabad|IN|17.38|78.46|HYD
Puyang|CN|29.46|119.89|YIW
Yokohama|JP|35.43|139.65|HND,NRT
Ibadan|NG|7.38|3.91|IBA,LOS
Singapore|SG|1.29|103.85|SIN
Wuxi|CN|31.57|120.29|WUX,PVG
Xiamen|CN|24.48|118.08|XMN
Ankara|TR|39.92|32.85|ESB
Tianshui|CN|34.58|105.74|THQ
Ningbo|CN|29.88|121.55|NGB,PVG
Ho Chi Minh City|VN|10.82|106.63|SGN
Shiyan|CN|32.65|110.78|WDS
Cape Town|ZA|-33.93|18.42|CPT
Taiyuan|CN|37.87|112.56|TYN
Berlin|DE|52.52|13.41|BER
Tangshan|CN|39.63|118.18|TSN,PEK
Hefei|CN|31.86|117.28|HFE
Madrid|ES|40.42|-3.70|MAD
Pyongyang|KP|39.03|125.75|FNJ
Casablanca|MA|33.59|-7.61|CMN
Zibo|CN|36.79|118.06|TNA
Zhongshan|CN|21.32|110.57|ZHA
Durban|ZA|-29.86|31.03|DUR
Changsha|CN|28.20|112.97|CSX
Kabul|AF|34.53|69.17|KBL
Ürümqi|CN|43.80|87.60|URC
Caracas|VE|10.49|-66.88|CCS
Dubai|AE|25.08|55.31|DXB
Pune|IN|18.52|73.86|PNQ,BOM
Sūrat|IN|21.20|72.83|STV
Jeddah|SA|21.49|39.19|JED
Shijiazhuang|CN|38.04|114.48|SJW
Kanpur|IN|26.47|80.35|LKO
Luanda|AO|-8.84|13.23|NBJ
Quezon City|PH|14.65|121.05|MNL
Addis Ababa|ET|9.02|38.75|ADD
Nairobi|KE|-1.28|36.82|NBO
Salvador|BR|-12.97|-38.51|SSA
Jaipur|IN|26.92|75.79|JAI
Dar es Salaam|TZ|-6.82|39.27|DAR
Lanzhou|CN|36.06|103.84|LHW
Incheon|KR|37.46|126.71|ICN
Yunfu|CN|22.93|112.04|FUO,CAN
Toronto|CA|43.70|-79.42|YYZ
Navi Mumbai|IN|19.04|73.02|BOM
Basrah|IQ|30.51|47.78|BSR
Osaka|JP|34.69|135.50|KIX
Mogadishu|SO|2.04|45.34|MGQ
Daegu|KR|35.87|128.59|TAE
Faisalabad|PK|31.42|73.09|LYP
İzmir|TR|38.41|27.14|ADB
Dakar|SN|14.69|-17.44|DSS
Lucknow|IN|26.84|80.92|LKO
Giza|EG|30.01|31.21|CAI
Fortaleza|BR|-3.72|-38.54|FOR
Cali|CO|3.44|-76.52|CLO
Surabaya|ID|-7.25|112.75|SUB
Belo Horizonte|BR|-19.92|-43.94|CNF
Nanchang|CN|28.68|115.85|KHN
Rome|IT|41.89|12.51|FCO
Mashhad|IR|36.32|59.57|MHD
Nagpur|IN|21.15|79.08|NAG
Maracaibo|VE|10.67|-71.61|MAR
Brasília|BR|-15.78|-47.93|BSB
Santo Domingo|DO|18.47|-69.89|SDQ
Nagoya|JP|35.18|136.91|NGO,KIX
Brisbane|AU|-27.47|153.03|BNE
Havana|CU|23.13|-82.38|HAV
Paris|FR|48.85|2.35|CDG,ORY
Al Mawşil al Jadīdah|IQ|36.33|43.11|EBL
Johannesburg|ZA|-26.20|28.04|JNB
Kowloon|HK|22.32|114.18|HKG
Al Başrah al Qadīmah|IQ|30.50|47.82|BSR
Almaty|KZ|43.26|76.93|ALA
Dadonghai|CN|18.22|109.51|SYX
Medellín|CO|6.25|-75.56|MDE
Tashkent|UZ|41.26|69.22|TAS
Algiers|DZ|36.73|3.09|ALG
Khartoum|SD|15.55|32.53|KRT
Accra|GH|5.56|-0.20|ACC
Guayaquil|EC|-2.20|-79.89|GYE
Ordos|CN|39.61|109.78|DSN
Sanaa|YE|15.35|44.21|SAH
Beirut|LB|33.89|35.50|BEY
Perth|AU|-31.95|115.86|PER
Sapporo|JP|43.07|141.35|CTS
Jilin|CN|43.85|126.56|CGQ
Bucharest|RO|44.43|26.11|OTP
Camayenne|GN|9.54|-13.69|CKY
Indore|IN|22.72|75.83|IDR
Iztapalapa|MX|19.36|-99.06|MEX
Conakry|GN|9.54|-13.68|CKY
Bayan Nur|CN|40.74|107.39|RLK
Maracay|VE|10.24|-67.59|VLN
Medan|ID|3.58|98.67|KNO
Rawalpindi|PK|33.60|73.05|ISB
Minsk|BY|53.90|27.57|MSQ
Budapest|HU|47.50|19.04|BUD
Mosul|IQ|36.34|43.12|EBL
Hamburg|DE|53.55|9.99|HAM
Curitiba|BR|-25.43|-49.27|CWB
Warsaw|PL|52.23|21.01|WAW
Bandung|ID|-6.92|107.61|BDO,CGK
Soweto|ZA|-26.27|27.86|JNB
Vienna|AT|48.21|16.37|VIE
Rabat|MA|34.01|-6.83|RBA,CMN
Ecatepec de Morelos|MX|19.60|-99.06|MEX
Barcelona|ES|41.39|2.16|BCN
Pretoria|ZA|-25.74|28.19|JNB
Aleppo|SY|36.20|37.16|ALP
Montréal|CA|45.51|-73.59|YUL
Kunshan|CN|31.38|120.95|PVG
Manila|PH|14.60|120.98|MNL
Patna|IN|25.59|85.14|PAT
Bhopal|IN|23.25|77.40|BHO
Manaus|BR|-3.10|-60.02|MAO
Xinyang|CN|32.12|114.07|XAI
Kaduna|NG|10.53|7.44|KAD
Phnom Penh|KH|11.56|104.92|KTI
Damascus|SY|33.51|36.29|DAM
Isfahan|IR|32.65|51.67|IFN
Ludhiāna|IN|30.91|75.85|HWR
Harare|ZW|-17.83|31.05|HRE
Kobe|JP|34.69|135.18|KIX
Bekasi|ID|-6.23|106.99|CGK
Kaohsiung|TW|22.62|120.31|KHH
Stockholm|SE|59.33|18.07|ARN
Caloocan City|PH|14.65|120.97|MNL
Guadalajara|MX|20.67|-103.39|GDL
Asunción|PY|-25.29|-57.65|ASU
Recife|BR|-8.05|-34.88|REC
Daejeon|KR|36.35|127.38|CJJ,ICN
Kumasi|GH|6.69|-1.62|KMS
Kota Bharu|MY|6.12|102.24|KBR
Kyoto|JP|35.02|135.75|KIX
Kuala Lumpur|MY|3.14|101.69|KUL
Karaj|IR|35.83|50.99|PYK
Kathmandu|NP|27.70|85.32|KTM
Palembang|ID|-2.92|104.75|PLM
Multan|PK|30.20|71.48|MUX
Tirunelveli|IN|8.73|77.68|TRV
Puebla|MX|19.04|-98.20|PBC,MEX
Hanoi|VN|21.02|105.84|HAN
Agra|IN|27.18|78.02|AGR,DEL
Córdoba|AR|-31.41|-64.18|COR
Tabriz|IR|38.08|46.29|TBZ
Novosibirsk|RU|55.04|82.93|OVB
Gwangju|KR|35.15|126.92|MWX
Bursa|TR|40.20|29.06|SAW
Vadodara|IN|22.30|73.21|BDQ
Belém|BR|-1.46|-48.50|BEL
Fushun|CN|41.89|123.94|SHE
Quito|EC|-0.23|-78.52|UIO
Fukuoka|JP|33.60|130.42|FUK
Antananarivo|MG|-18.91|47.54|TNR
Luoyang|CN|34.68|112.45|LYA
Hyderabad|PK|25.39|68.37|WNS
Valencia|VE|10.16|-68.01|VLN
Gujranwala|PK|32.16|74.19|SKT
Barranquilla|CO|10.97|-74.78|BAQ
Guankou|CN|28.16|113.63|CSX
Lubumbashi|CD|-11.66|27.48|FBM
Porto Alegre|BR|-30.03|-51.23|POA
Tangerang|ID|-6.18|106.63|CGK
Najafgarh|IN|28.61|76.98|DEL
Santa Cruz de la Sierra|BO|-17.79|-63.18|VVI
Handan|CN|36.60|114.47|HDG
Kampala|UG|0.32|32.58|EBB
Yekaterinburg|RU|56.85|60.61|SVX
Khulna|BD|22.81|89.56|JSR
Douala|CM|4.05|9.70|DLA
Gorakhpur|IN|29.45|75.67|HSS,DEL
Sharjah|AE|25.34|55.41|DXB
Mecca|SA|21.43|39.83|JED
Makassar|ID|-5.15|119.43|UPG
Juárez|MX|31.72|-106.46|CJS
Kawasaki|JP|35.52|139.72|HND,NRT
South Tangerang|ID|-6.29|106.72|CGK
Baotou|CN|40.58|110.02|BAV
Tijuana|MX|32.50|-117.00|TIJ
Medina|SA|24.47|39.61|MED
Yaoundé|CM|3.87|11.52|NSI
Bamako|ML|12.65|-8.00|BKO
Nashik|IN|20.00|73.79|ISK,BOM
Semarang|ID|-6.99|110.42|SRG
Brazzaville|CG|-4.27|15.28|BZV
Pimpri|IN|18.62|73.81|PNQ,BOM
Nizhniy Novgorod|RU|56.33|44.00|GOJ
Amman|JO|31.96|35.95|ADJ
Budta|PH|7.20|124.44|CBO
Belgrade|RS|44.80|20.47|BEG
Montevideo|UY|-34.90|-56.19|MVD
Lusaka|ZM|-15.41|28.29|LUN
Xuchang|CN|34.03|113.86|CGO
Kalyān|IN|19.24|73.14|BOM
Thāne|IN|19.20|72.96|BOM
Munich|DE|48.14|11.58|MUC
Ra’s Bayrūt|LB|33.90|35.48|BEY
Shiraz|IR|29.61|52.53|SYZ
Adana|TR|36.99|35.33|COV
Suwon|KR|37.29|127.01|ICN
León de los Aldama|MX|21.13|-101.67|BJX,GDL
Milan|IT|45.46|9.19|MXP
Port-au-Prince|HT|18.54|-72.34|PAP
Adelaide|AU|-34.93|138.60|ADL
Meerut|IN|28.98|77.71|DEL
Nowrangapur|IN|19.23|82.55|UKE
Faridabad|IN|28.41|77.31|DEL
Peshawar|PK|34.01|71.58|PEW
Davao|PH|7.07|125.61|DVO
Mandalay|MM|21.97|96.08|MDL
Yueyang|CN|29.37|113.09|YYA
Santiago de los Caballeros|DO|19.45|-70.70|STI
Omdurman|SD|15.64|32.48|KRT
Anshan|CN|41.12|122.99|SHE
Tongshan|CN|34.18|117.16|XUZ
Ghāziābād|IN|28.67|77.44|DEL
Depok|ID|-6.40|106.82|CGK
Saitama|JP|35.91|139.66|HND,NRT
Dombivli|IN|19.22|73.08|BOM
Maputo|MZ|-25.97|32.58|MPM
Gustavo Adolfo Madero|MX|19.49|-99.11|MEX
Fuzhou|CN|26.06|119.31|FOC
Rājkot|IN|22.29|70.79|HSR
Rosario|AR|-32.95|-60.64|ROS
Guiyang|CN|26.58|106.72|KWE
Goiânia|BR|-16.68|-49.25|GYN
Guarulhos|BR|-23.46|-46.53|GRU
Prague|CZ|50.09|14.42|PRG
Varanasi|IN|25.32|83.01|VNS
Batam|ID|1.15|104.02|BTH
Copenhagen|DK|55.68|12.57|CPH
Sofia|BG|42.70|23.32|SOF
Tripoli|LY|32.89|13.19|MJI
Port Harcourt|NG|4.78|7.01|PHC
Hiroshima|JP|34.40|132.45|HIJ
Zapopan|MX|20.72|-103.38|GDL
Lijiang|CN|26.87|100.22|LJG
Monterrey|MX|25.68|-100.32|MTY
Samara|RU|53.20|50.15|KUF
Omsk|RU|54.99|73.37|OMS
Benin City|NG|6.34|5.63|BNI
Malingao|PH|7.16|124.47|CBO
Baku|AZ|40.38|49.89|GYD
Maiduguri|NG|11.85|13.16|MIU
Kazan|RU|55.79|49.12|KZN
Ciudad Nezahualcoyotl|MX|19.40|-99.01|MEX
Yerevan|AM|40.18|44.51|EVN
Amritsar|IN|31.62|74.88|ATQ
Ouagadougou|BF|12.37|-1.53|OUA
Yono|JP|35.88|139.63|HND,NRT
Allahābād|IN|25.44|81.84|IXD
Goyang-si|KR|37.66|126.83|ICN
Gaziantep|TR|37.06|37.38|GZT
Visakhapatnam|IN|17.68|83.20|VTZ
Sendai|JP|38.27|140.87|SDJ
Chelyabinsk|RU|55.15|61.43|CEK
Datong|CN|40.09|113.29|DAT
Tbilisi|GE|41.69|44.83|TBS
Changshu City|CN|31.65|120.74|WUX,PVG
Taichung|TW|24.15|120.68|RMQ,TPE
Teni|IN|10.01|77.48|IXM
Xianyang|CN|34.34|108.70|XIY
Ufa|RU|54.74|55.97|UFA
Seongnam-si|KR|37.44|127.14|ICN
Campinas|BR|-22.91|-47.06|GRU
Jabalpur|IN|23.17|79.95|JLR
Hāora|IN|22.58|88.32|CCU
Huainan|CN|32.63|117.00|HFE
Dublin|IE|53.33|-6.25|DUB
Calgary|CA|51.05|-114.09|YYC
Brussels|BE|50.85|4.35|BRU
Aurangabad|IN|19.88|75.34|IXU
Volgograd|RU|48.72|44.50|VOG
Nova Iguaçu|BR|-22.76|-43.45|GIG
Jieyang|CN|23.54|116.37|SWA
Zhu Cheng City|CN|36.00|119.40|TAO
Shivaji Nagar|IN|18.53|73.85|PNQ,BOM
Kitakyushu|JP|33.85|130.85|KKJ
Solāpur|IN|17.67|75.91|LTU
Baoding|CN|38.85|115.49|SJW,PEK
Guatemala City|GT|14.64|-90.51|GUA
Benxi|CN|41.29|123.77|SHE
Birmingham|GB|52.48|-1.90|BHX
Perm|RU|58.01|56.25|PEE
Srinagar|IN|34.09|74.81|SXR
Zaria|NG|11.11|7.72|KAD
Managua|NI|12.13|-86.25|MGA
Port Elizabeth|ZA|-33.96|25.61|PLZ
Fès|MA|34.03|-5.00|FEZ
Köln|DE|50.93|6.95|DUS
Ulsan|KR|35.54|129.32|PUS
Chandigarh|IN|30.74|76.79|IXC
Coimbatore|IN|11.01|76.97|CJB
Naples|IT|40.85|14.27|NAP,FCO
Maceió|BR|-9.67|-35.74|MCZ
Cartagena|CO|10.40|-75.51|CTG
Changzhou|CN|31.77|119.95|WUX,PVG
Sulţānah|SA|24.49|39.59|MED
Monrovia|LR|6.30|-10.80|ROB
Kingston|JM|18.00|-76.79|KIN
Erbil|IQ|36.18|44.01|EBL
Krasnoyarsk|RU|56.02|92.87|KJA
Nay Pyi Taw|MM|19.75|96.13|NYT
Jodhpur|IN|26.27|73.01|JDH
Chiba|JP|35.60|140.12|HND,NRT
São Luís|BR|-2.53|-44.30|SLZ
Madurai|IN|9.92|78.12|IXM
Sale|MA|34.05|-6.80|RBA,CMN
Huaibei|CN|33.97|116.79|XUZ
Cochabamba|BO|-17.39|-66.16|CBB
Abobo|CI|5.42|-4.02|ABJ
Kaifeng|CN|34.80|114.31|CGO
Abū Ghurayb|IQ|33.31|44.18|BGW
Qom|IR|34.64|50.88|IKA
Bishkek|KG|42.87|74.59|BSZ
Guwahati|IN|26.18|91.75|GAU
Aba|NG|5.11|7.37|PHC
Pingdingshan|CN|33.74|113.30|CGO
Gwalior|IN|26.23|78.17|GWL
Qiqihar|CN|47.34|123.96|NDG
Klang|MY|3.04|101.44|KUL
Mendoza|AR|-32.89|-68.83|MDZ
Konya|TR|37.87|32.48|KYA
Mbuji-Mayi|CD|-6.14|23.59|MJM
Vijayawada|IN|16.51|80.65|VGA
Pikine|SN|14.76|-17.39|DSS
Turin|IT|45.07|7.69|TRN,MXP
Mysore|IN|12.30|76.64|MYQ,BLR
Wenzhou|CN|28.00|120.67|WNZ
Liverpool|GB|53.41|-2.98|MAN
Saratov|RU|51.54|46.01|GSV
Rohini|IN|28.74|77.07|DEL
Tegucigalpa|HN|14.08|-87.21|XPL
Bucheon-si|KR|37.50|126.78|ICN
Voronezh|RU|51.67|39.18|VOZ
Ranchi|IN|23.34|85.31|IXR
Ulan Bator|MN|47.91|106.88|UBN
Takeo|KH|10.99|104.78|KTI
Ahvaz|IR|31.32|48.68|AWZ
Arequipa|PE|-16.40|-71.53|AQP
Padang|ID|-0.95|100.35|PDG
Hubli|IN|15.35|75.13|HBX
Zhabei|CN|31.26|121.46|PVG
Marrakesh|MA|31.63|-8.00|RAK,CMN
Denpasar|ID|-8.65|115.22|DPS
Kampung Baru Subang|MY|3.15|101.53|KUL
Duque de Caxias|BR|-22.79|-43.31|GIG
Jos|NG|9.93|8.89|JOS
Valencia|ES|39.47|-0.38|VLC
Ilorin|NG|8.50|4.54|ILR
Callao|PE|-12.06|-77.12|LIM
La Paz|BO|-16.50|-68.15|LPB
Ottawa|CA|45.41|-75.70|YOW
Barquisimeto|VE|10.06|-69.36|BRM
Chihuahua|MX|28.64|-106.09|CUU
Nanning|CN|22.82|108.32|NNG
Freetown|SL|8.49|-13.24|FNA
Johor Bahru|MY|1.47|103.76|JHB
Jerusalem|IL|31.77|35.22|TLV
Bandar Lampung|ID|-5.43|105.26|TKG,CGK
Bogor|ID|-6.59|106.79|CGK
Narela|IN|28.85|77.09|DEL
Mombasa|KE|-4.05|39.66|MBA
Cebu City|PH|10.32|123.89|CEB
Muscat|OM|23.58|58.41|MCT
Marseille|FR|43.30|5.38|MRS,NCE
Zarqa|JO|32.07|36.09|ADJ
Naucalpan de Juárez|MX|19.48|-99.24|MEX
Çankaya|TR|39.92|32.86|ESB
Rahim Yar Khan|PK|28.42|70.30|RYK
Pasragad Branch|IR|34.78|48.47|HDM
Boumerdas|DZ|36.77|3.48|ALG
Jalandhar|IN|31.33|75.58|HWR
Thiruvananthapuram|IN|8.49|76.95|TRV
Sakai|JP|34.58|135.47|KIX
Anyang|CN|36.10|114.38|HDG
San Miguel de Tucumán|AR|-26.82|-65.22|TUC
Cotonou|BJ|6.37|2.42|COO
Salem|IN|11.65|78.16|TRZ,BLR
Mérida|MX|20.98|-89.62|MID
Tiruchirappalli|IN|10.82|78.70|TRZ
Homs|SY|34.73|36.72|DAM
Hohhot|CN|40.81|111.65|HET
Niamey|NE|13.51|2.11|NIM
Tainan|TW|22.99|120.21|TNN
Shangyu|CN|30.02|120.87|HGH,PVG
Łódź|PL|51.77|19.47|LCJ,WAW
Dammam|SA|26.43|50.10|DMM
Xining|CN|36.63|101.76|XNN
Kahrīz|IR|34.38|47.06|KSH
Kota|IN|25.18|75.84|JAI
Natal|BR|-5.79|-35.21|NAT
Bhubaneshwar|IN|20.27|85.83|BBI
Qinhuangdao|CN|39.93|119.59|BPE
Hengyang|CN|26.89|112.62|HNY
Antalya|TR|36.91|30.70|AYT
Kraków|PL|50.06|19.94|KRK
Alīgarh|IN|27.88|78.07|DXN,DEL
Da Nang|VN|16.07|108.22|DAD
Pietermaritzburg|ZA|-29.62|30.39|DUR
Lomé|TG|6.13|1.22|LFW
Trujillo|PE|-8.12|-79.03|TRU
Malang|ID|-7.98|112.63|SUB
Ciudad Guayana|VE|8.35|-62.64|PZO
Bareilly|IN|28.37|79.43|BEK
Kigali|RW|-1.95|30.06|KGL
Teresina|BR|-5.09|-42.80|THE
Xinxiang|CN|35.19|113.80|CGO
São Bernardo do Campo|BR|-23.69|-46.56|GRU
Hegang|CN|47.35|130.30|JMU
Riga|LV|56.95|24.11|RIX
Amsterdam|NL|52.37|4.89|AMS
Oyo|NG|7.85|3.93|ILR,LOS
Quetta|PK|30.18|67.00|UET
Nottingham|GB|52.95|-1.15|MAN,BHX
Campo Grande|BR|-20.44|-54.65|CGR
Ashgabat|TM|37.95|58.38|ASB
Álvaro Obregón|MX|19.36|-99.20|MEX
Muzaffarābād|PK|34.37|73.47|ISB
Bağcılar|TR|41.04|28.86|IST,SAW
As Sulaymānīyah|IQ|35.56|45.43|ISU
San Luis Potosí|MX|22.15|-100.98|SLP
Aguascalientes|MX|21.88|-102.28|AGU,GDL
Cúcuta|CO|7.89|-72.51|CUC
Morādābād|IN|28.84|78.78|MZS,DEL
N'Djamena|TD|12.11|15.04|NDJ
Langfang|CN|39.51|116.69|PEK
Zhumadian|CN|32.98|114.03|XAI
Yantai|CN|37.48|121.44|YNT
Hermosillo|MX|29.10|-110.98|HMO
Edmonton|CA|53.55|-113.47|YEG
Jeonju|KR|35.82|127.15|KUV,ICN
Saltillo|MX|25.42|-101.01|SLW,MTY
Zhuzhou|CN|27.83|113.15|CSX
Subang Jaya|MY|3.04|101.58|KUL
Bhiwandi|IN|19.30|73.06|BOM
Pekanbaru|ID|0.52|101.44|PKU
Sevilla|ES|37.38|-5.97|SVQ,AGP
Tol’yatti|RU|53.53|49.35|KUF
Jaboatão|BR|-8.18|-35.00|REC
Shizuoka|JP|34.98|138.38|FSZ,HND
Santo Domingo Oeste|DO|18.50|-70.00|SDQ
Rājshāhi|BD|24.37|88.60|RJH
Santo Domingo Este|DO|18.49|-69.86|SDQ
City of Balikpapan|ID|-1.24|116.89|BPN
Battagram|PK|34.68|73.02|ISB
Changzhi|CN|35.21|111.74|YCU
Bulawayo|ZW|-20.15|28.58|BUQ
Zagreb|HR|45.81|15.98|ZAG
Agadir|MA|30.42|-9.60|AGA
Sarajevo|BA|43.85|18.36|SJJ
La Plata|AR|-34.92|-57.95|EZE
Tunis|TN|36.82|10.17|TUN
Zhangjiakou|CN|40.81|114.88|ZQZ,PEK
Zigong|CN|29.34|104.78|YBP
Mexicali|MX|32.63|-115.45|MXL
Fuxin|CN|42.02|121.66|CHG
Enugu|NG|6.44|7.50|ENU
Tangier|MA|35.77|-5.80|TNG
Huangshi|CN|30.25|115.05|EHU
Liaoyang|CN|41.27|123.17|SHE
Sheffield|GB|53.38|-1.47|MAN
Kumamoto|JP|32.81|130.69|KMJ
Raipur|IN|21.23|81.63|RPR
General Santos|PH|6.11|125.17|GES
Dushanbe|TJ|38.54|68.78|DYU
Osasco|BR|-23.53|-46.79|GRU
Culiacán|MX|24.79|-107.39|CUL
Matola|MZ|-25.96|32.46|MPM
Zaragoza|ES|41.66|-0.88|ZAZ
Xiangtan|CN|27.85|112.90|CSX
Guadalupe|MX|25.68|-100.26|MTY
Acapulco de Juárez|MX|16.85|-99.91|ACA
Ipoh|MY|4.58|101.08|IPH
Mississauga|CA|43.58|-79.66|YYZ
Puyang Chengguanzhen|CN|35.71|115.01|HZA
Nantong|CN|32.03|120.87|WUX,PVG
Mudanjiang|CN|44.58|129.60|MDG
Athens|GR|37.98|23.73|ATH
Santo André|BR|-23.66|-46.54|GRU
Nouakchott|MR|18.09|-15.98|NKC
Pointe-Noire|CG|-4.78|11.86|PNR
Tlalnepantla|MX|19.54|-99.20|MEX
João Pessoa|BR|-7.12|-34.86|JPA
Ansan-si|KR|37.32|126.82|ICN
Benghazi|LY|32.11|20.07|BEN
Frankfurt am Main|DE|50.12|8.68|FRA
Krasnodar|RU|45.04|38.98|KRR
Guilin|CN|25.28|110.29|KWL
Palermo|IT|38.13|13.34|PMO
Colombo|LK|6.94|79.85|RML
Lilongwe|MW|-13.97|33.79|LLW
Oran|DZ|35.70|-0.64|ORN
Diyarbakır|TR|37.91|40.22|DIY
Taguig|PH|14.52|121.08|MNL
Ulyanovsk|RU|54.33|48.39|ULV
Kotli|PK|33.52|73.90|ISB
Okayama|JP|34.65|133.93|OKJ,KIX
Zhanjiang|CN|21.28|110.34|ZHA
Al Aḩmadī|KW|29.08|48.08|KWI
Yogyakarta|ID|-7.80|110.36|YIA
North York|CA|43.77|-79.42|YYZ
Chisinau|MD|47.01|28.86|RMO
Wrocław|PL|51.10|17.03|WRO
Cheongju-si|KR|36.64|127.49|CJJ,ICN
Anyang-si|KR|37.39|126.93|ICN
Tébessa|DZ|35.40|8.12|TEE
Zhenjiang|CN|32.21|119.46|NKG
Winnipeg|CA|49.88|-97.15|YWG
Dandong|CN|40.13|124.39|DDG
Izhevsk|RU|56.85|53.20|IJK
Jaboatão dos Guararapes|BR|-8.11|-35.01|REC
Shaoguan|CN|24.80|113.58|HSC,CAN
Yancheng|CN|33.36|120.16|YNZ
Cancún|MX|21.17|-86.85|CUN
Contagem|BR|-19.93|-44.05|CNF
Santiago de Querétaro|MX|20.59|-100.39|QRO,MEX
Bhilai|IN|21.21|81.43|RPR
Panshan|CN|41.19|122.05|AOG
Djibouti|DJ|11.59|43.15|JIB
Kermanshah|IR|34.31|47.06|KSH
Coyoacán|MX|19.35|-99.16|MEX
Ribeirão Preto|BR|-21.18|-47.81|RAO
Al Ḩudaydah|YE|14.80|42.95|SAH
Pasig City|PH|14.59|121.06|MNL
Bristol|GB|51.46|-2.60|BRS
Jamshedpur|IN|22.80|86.19|IXR
Haikou|CN|20.05|110.34|HAK
Ta‘izz|YE|13.58|44.02|TAI
São José dos Campos|BR|-23.18|-45.89|GRU
Santa María Chimalhuacán|MX|19.42|-98.95|MEX
Taizhou|CN|32.49|119.91|YTY
Xingtai|CN|37.06|114.49|HDG
Borivli|IN|19.23|72.86|BOM
Torreón|MX|25.54|-103.42|TRC
Yaroslavl|RU|57.63|39.87|IAR
Benoni|ZA|-26.19|28.32|JNB
Hamamatsu|JP|34.70|137.73|FSZ
Cochin|IN|9.94|76.26|COK
Jinzhou|CN|41.11|121.14|JNZ
Amrāvati|IN|20.93|77.75|AVR
Abu Dhabi|AE|24.45|54.40|AUH
Haiphong|VN|20.86|106.68|HPH
Islamabad|PK|33.72|73.04|ISB
Kirkuk|IQ|35.47|44.39|KIK
Sāngli|IN|16.85|74.56|KLH
Vancouver|CA|49.25|-123.12|YVR
Scarborough|CA|43.77|-79.26|YYZ
Shuangyashan|CN|46.64|131.15|JMU
Situbondo|ID|-7.71|114.01|SUB
Barnaul|RU|53.36|83.76|BAX
Rotterdam|NL|51.92|4.48|AMS
Morelia|MX|19.70|-101.18|MLM
Luancheng|CN|37.88|114.65|SJW
Rasht|IR|37.28|49.59|RAS
Abeokuta|NG|7.16|3.35|LOS
Essen|DE|51.46|7.01|DUS
Kayseri|TR|38.73|35.49|ASR
Glasgow|GB|55.87|-4.26|EDI,GLA
Gold Coast|AU|-28.00|153.43|BNE
Yingkou|CN|40.66|122.23|YKH
Abuja|NG|9.06|7.50|ABV
Las Piñas|PH|14.45|120.98|MNL
Zhangzhou|CN|24.51|117.66|XMN
Stuttgart|DE|48.78|9.18|STR,FRA
Reynosa|MX|26.08|-98.29|REX,MTY
Dortmund|DE|51.51|7.47|DUS
Vladivostok|RU|43.11|131.87|VVO
Irkutsk|RU|52.30|104.30|IKT
Blantyre|MW|-15.78|35.01|BLZ
New Kingston|JM|18.01|-76.78|KIN
Üsküdar|TR|41.02|29.01|IST,SAW
Genoa|IT|44.40|8.94|GOA,MXP
Cuttack|IN|20.46|85.88|BBI
Oslo|NO|59.91|10.75|OSL
Hachiōji|JP|35.66|139.32|HND
Khabarovsk|RU|48.48|135.08|KHV
Khabarovsk Vtoroy|RU|48.44|135.13|KHV
Libreville|GA|0.39|9.45|LBV
Kerman|IR|30.28|57.08|KER
Chiclayo|PE|-6.77|-79.84|CIX
Orūmīyeh|IR|37.55|45.08|OMH
Bahçelievler|TR|41.00|28.86|IST,SAW
Bengbu|CN|32.94|117.36|BFY
Tlaquepaque|MX|20.64|-103.29|GDL
Tlalpan|MX|19.30|-99.16|MEX
Umraniye|TR|41.02|29.12|IST,SAW
Düsseldorf|DE|51.22|6.78|DUS
Banjarmasin|ID|-3.32|114.59|BDJ
Göteborg|SE|57.71|11.97|GOT
Shihezi|CN|44.30|86.04|URC
Bucaramanga|CO|7.13|-73.12|BGA
Kuching|MY|1.55|110.33|KCH
Poznań|PL|52.41|16.93|POZ
Málaga|ES|36.72|-4.42|AGP
Bouaké|CI|7.69|-5.03|BYK
Nyala|SD|12.05|24.88|UYL
Asmara|ER|15.34|38.93|ASM
Sokoto|NG|13.06|5.24|SKO
Uberlândia|BR|-18.92|-48.28|UDI
Onitsha|NG|6.15|6.79|ABB
Honchō|JP|35.70|139.99|HND,NRT
Hamhŭng|KP|39.92|127.54|DSO
Sorocaba|BR|-23.50|-47.46|VCP,GRU
Helsinki|FI|60.17|24.94|HEL
Warangal|IN|18.00|79.58|HYD
Santiago de Cuba|CU|20.02|-75.83|SCU
Siping|CN|43.16|124.38|CGQ
Kagoshima|JP|31.57|130.55|KOJ
Surakarta|ID|-7.56|110.83|SOC
Huai'an|CN|33.59|119.02|HIA
Bhavnagar|IN|21.76|72.15|STV
Mar del Plata|AR|-38.00|-57.56|MDQ
Bahawalpur|PK|29.40|71.68|MUX
Zahedan|IR|29.50|60.86|ZAH
Aden|YE|12.78|45.04|ADE
Nanded|IN|19.16|77.31|NDC
Orenburg|RU|51.77|55.10|REN
Changwon|KR|35.23|128.68|PUS
Pristina|XK|42.67|21.17|PRN
Jiamusi|CN|46.80|130.32|JMU
Antipolo|PH|14.63|121.12|MNL
Neijiang|CN|29.58|105.06|LZO
Bremen|DE|53.08|8.81|BRE,HAM
Meknès|MA|33.89|-5.55|FEZ,CMN
Banqiao|TW|25.01|121.47|TPE
Sargodha|PK|32.09|72.67|LYP
Bangui|CF|4.36|18.55|BGF
Vilnius|LT|54.69|25.28|VNO
Yangzhou|CN|32.40|119.44|NKG
Novokuznetsk|RU|53.76|87.11|NOZ
Kisangani|CD|0.52|25.19|FKI
Port Said|EG|31.27|32.30|PSD,CAI
Mersin|TR|36.81|34.64|COV
Tuxtla|MX|16.76|-93.11|TGZ
Raurkela|IN|22.22|84.86|IXR
Warri|NG|5.52|5.75|QRW
Guli|CN|28.88|120.03|YIW
Ebute Ikorodu|NG|6.60|3.49|LOS
Tanggu|CN|39.02|117.65|TSN,PEK
Jiangmen|CN|22.58|113.08|CAN
Cuauhtémoc|MX|19.45|-99.15|MEX
Ta’if|SA|21.27|40.42|TIF,JED
Beira|MZ|-19.84|34.84|BEW
Guntur|IN|16.30|80.46|VGA
Touba|SN|14.85|-15.88|DSS
Québec|CA|46.81|-71.21|YQB
Hamadān|IR|34.80|48.51|HDM
Cangzhou|CN|38.32|116.87|TSN,PEK
San Salvador|SV|13.69|-89.19|SAL
Dehra Dūn|IN|30.32|78.03|DED
Cuiabá|BR|-15.60|-56.10|CGB
Petaling Jaya|MY|3.11|101.61|KUL
Macau|MO|22.20|113.55|MFM
Bhayandar|IN|19.30|72.85|BOM
Esenler|TR|41.04|28.88|IST,SAW
Ryazan’|RU|54.63|39.69|ZIA
Hamilton|CA|43.25|-79.85|YYZ
Tyumen|RU|57.15|65.53|TJM
Durgapur|IN|23.52|87.31|RDP
Victoria de Durango|MX|24.02|-104.66|DGO
Ajmer|IN|26.45|74.64|KQH
Lisbon|PT|38.72|-9.13|LIS
Changde|CN|29.03|111.70|CGD
Jiaozuo|CN|35.24|113.23|LYA
Ulhasnagar|IN|19.22|73.15|BOM
Kolhāpur|IN|16.70|74.23|KLH
Lipetsk|RU|52.60|39.57|VOZ
Siliguri|IN|26.71|88.43|IXB
Hannover|DE|52.37|9.73|HAJ,HAM
Eskişehir|TR|39.78|30.52|AOE,SAW
Āzādshahr|IR|34.79|48.57|HDM
Salta|AR|-24.79|-65.41|SLA
Penza|RU|53.20|45.00|PEZ
Tembisa|ZA|-26.00|28.23|JNB
Bilimora|IN|20.77|72.96|STV,BOM
Aparecida de Goiânia|BR|-16.82|-49.24|GYN
Puente Alto|CL|-33.61|-70.58|SCL
Makati City|PH|14.55|121.03|MNL
Tonghua|CN|41.72|125.93|TNH
Naberezhnyye Chelny|RU|55.73|52.41|NBC
Leicester|GB|52.64|-1.13|BHX
Wuhu|CN|31.34|118.37|NKG
Niigata|JP|37.89|139.01|KIJ
Karol Bāgh|IN|28.65|77.19|DEL
Leipzig|DE|51.34|12.37|LEJ,BER
Kalininskiy|RU|60.00|30.39|LED
Duisburg|DE|51.43|6.77|DUS
Āsansol|IN|23.68|86.98|RDP
Arāk|IR|34.09|49.70|HDM
Astrakhan|RU|46.35|48.04|ASF
Zhuhai|CN|22.28|113.57|ZUH,CAN
Pohang|KR|36.03|129.36|TAE
Nürnberg|DE|49.45|11.08|NUE,MUC
Shashi|CN|30.31|112.24|SHS
Makhachkala|RU|42.98|47.50|MCX
Cimahi|ID|-6.87|107.54|BDO,CGK
Wuwei|CN|37.93|102.63|JIC
Jamnagar|IN|22.47|70.07|JGA
Aracaju|BR|-10.91|-37.07|AJU
Ajman City|AE|25.40|55.48|DXB
Jianshui|CN|24.28|101.22|LNJ
Port Sudan|SD|19.62|37.22|PZU
Santa Fe|AR|-31.65|-60.71|SFN
San Pedro Sula|HN|15.50|-88.03|SAP
Toluca|MX|19.29|-99.65|MEX
Ciudad López Mateos|MX|19.56|-99.26|MEX
Suez|EG|29.97|32.53|CCE,CAI
Dresden|DE|51.05|13.74|DRS,BER
Tomsk|RU|56.50|84.97|TOF
Masina|CD|-4.38|15.39|FIH
Sahāranpur|IN|29.97|77.55|DED,DEL
Cuautitlán Izcalli|MX|19.64|-99.22|MEX
Gulbarga|IN|17.34|76.84|LTU
Bhātpāra|IN|22.87|88.40|CCU
Najaf|IQ|32.03|44.35|NJF
Feira de Santana|BR|-12.27|-38.97|SSA
Shah Alam|MY|3.09|101.53|KUL
Himeji|JP|34.82|134.70|KIX
Homyel'|BY|52.43|30.98|GME
Qionghai|CN|19.24|110.46|HAK
Okene|NG|7.55|6.24|AKR
Uijeongbu-si|KR|37.74|127.05|ICN
East London|ZA|-33.02|27.91|ELS
Yazd|IR|31.90|54.37|AZD
Hargeysa|SO|9.56|44.06|HGA
Sialkot|PK|32.49|74.53|SKT
Kemerovo|RU|55.33|86.08|KEJ
Yichang|CN|30.71|111.28|YIH
Hwaseong-si|KR|37.21|126.82|ICN
Yinchuan|CN|38.47|106.27|INC
Skopje|MK|42.00|21.43|SKP
Vereeniging|ZA|-26.67|27.93|JNB
The Hague|NL|52.08|4.30|AMS
Mixco|GT|14.63|-90.61|GUA
Lyon|FR|45.75|4.85|LYS
Londrina|BR|-23.31|-51.16|LDB
Jiaojiang|CN|28.70|121.47|HYN
Matsudo|JP|35.78|139.90|HND,NRT
Juiz de Fora|BR|-21.76|-43.35|JDF,GIG
Nishinomiya-hama|JP|34.72|135.33|KIX
Tula|RU|54.20|37.62|DME
Kawaguchi|JP|35.81|139.71|HND,NRT
Ciudad Apodaca|MX|25.78|-100.19|MTY
Zunyi|CN|27.69|106.91|ZYI
Jiaxing|CN|30.75|120.75|HGH,PVG
Belford Roxo|BR|-22.76|-43.40|GIG
Jammu|IN|32.74|74.87|IXJ
Liaoyuan|CN|42.90|125.14|TNH
Edinburgh|GB|55.95|-3.20|EDI,GLA
Kananga|CD|-5.90|22.42|KGA
Bloemfontein|ZA|-29.12|26.21|BFN
Xiangyang|CN|32.04|112.14|XFN
Gdańsk|PL|54.35|18.65|GDN
Calabar|NG|4.96|8.33|CBQ
Dadukou|CN|26.55|101.71|PZI
Joinville|BR|-26.30|-48.85|NVT
Ḩamāh|SY|35.13|36.76|ALP
Kurnool|IN|15.83|78.04|KJB
Antwerpen|BE|51.22|4.40|BRU
Kanazawa|JP|36.60|136.62|KMQ
Karabağlar|TR|38.37|27.14|ADB
Zamboanga|PH|6.91|122.07|ZAM
Kirov|RU|58.60|49.66|KVX
Ujjain|IN|23.18|75.78|IDR
Kota Kinabalu|MY|5.97|116.07|BKI
Niterói|BR|-22.88|-43.10|GIG
Hengshui|CN|37.73|115.70|SJW
Tabuk|SA|28.40|36.57|TUU
Pontianak|ID|-0.03|109.33|PNK
Leeds|GB|53.80|-1.55|MAN
Namp’o|KP|38.74|125.41|FNJ
Bacolod City|PH|10.67|122.95|BCD
São João de Meriti|BR|-22.80|-43.37|GIG
Mansilingan|PH|10.63|122.98|BCD
Manado|ID|1.48|124.85|MDC
Karagandy|KZ|49.80|73.10|KGF
Jining|CN|35.41|116.58|JNG
Constantine|DZ|36.37|6.61|CZL
Juba|SS|4.85|31.58|JUB
Muratpaşa|TR|36.89|30.76|AYT
Utsunomiya|JP|36.57|139.88|IBR,NRT
Heroica Matamoros|MX|25.88|-97.50|MAM
Şanlıurfa|TR|37.17|38.79|GNY
Chengde|CN|40.95|117.96|CDE,PEK
Ōita|JP|33.23|131.60|KMJ
Cardiff|GB|51.48|-3.18|BRS
San Juan|AR|-31.54|-68.54|UAQ
Cheboksary|RU|56.13|47.25|CSY
Boksburg|ZA|-26.21|28.26|JNB
Cagayan de Oro|PH|8.48|124.65|CGY
Matsuyama|JP|33.84|132.77|MYJ
San Nicolás de los Garza|MX|25.74|-100.30|MTY
Amagasaki|JP|34.72|135.42|KIX
Carrefour|HT|18.54|-72.40|PAP
Shyamnagar|IN|22.83|88.37|CCU
Dasmariñas|PH|14.33|120.94|MNL
Malatya|TR|38.35|38.32|MLX
Nangi|IN|22.51|88.22|CCU
Pereira|CO|4.81|-75.70|PEI,BOG
Kozhikode|IN|11.25|75.78|CCJ
Mawlamyine|MM|16.49|97.63|RGN
Iquitos|PE|-3.75|-73.25|IQT
Kurashiki|JP|34.58|133.77|OKJ,KIX
Sunch’ŏn|KP|39.43|125.93|FNJ
Sultangazi|TR|41.11|28.87|IST,SAW
Garoua|CM|9.30|13.40|GOU
Murcia|ES|37.99|-1.13|RMU
Mwanza|TZ|-2.52|32.90|MWZ
Uyo|NG|5.05|7.93|QUO
Bei’an|CN|48.27|126.60|DTU
Mālegaon|IN|20.55|74.53|ISK
Davangere|IN|14.47|75.93|HBX
Kaliningrad|RU|54.71|20.51|KGD
Karbala|IQ|32.62|44.02|BGW
Masan|KR|35.13|126.83|MWX
Ananindeua|BR|-1.37|-48.37|BEL
Balikpapan|ID|-1.27|116.83|BPN
Brampton|CA|43.68|-79.77|YYZ
Toulouse|FR|43.60|1.44|TLS
Tel Aviv|IL|32.08|34.78|TLV
Namangan|UZ|41.00|71.67|NMA
Katsina|NG|12.99|7.60|DKA
Welkom|ZA|-27.98|26.74|BFN
Santa Marta|CO|11.24|-74.20|BAQ
Al Maḩallah al Kubrá|EG|30.97|31.17|CAI
Venustiano Carranza|MX|19.44|-99.10|MEX
Jalgaon|IN|21.00|75.57|IXU
Yokosuka|JP|35.28|139.67|HND,NRT
Akola|IN|20.71|77.00|AVR
Belgaum|IN|15.85|74.50|GOX
Veracruz|MX|19.18|-96.14|VER
Luqiao|CN|28.58|121.37|WNZ
Maltepe|TR|40.94|29.16|IST,SAW
Al Kharj|SA|24.16|47.33|RUH
Barcelona|VE|10.14|-64.69|BLA
Chaozhou|CN|23.65|116.62|SWA
Xalapa de Enríquez|MX|19.53|-96.92|VER
Ado-Ekiti|NG|7.62|5.22|AKR
Bratislava|SK|48.15|17.11|BTS
Gaya|IN|24.80|85.00|GAY
Udaipur|IN|24.59|73.71|UDR
Likasi|CD|-10.98|26.74|FBM
Luxor|EG|25.70|32.64|LXR
Ibagué|CO|4.44|-75.23|IBE,BOG
Shaoxing|CN|30.00|120.58|HGH,PVG
Ivanovo|RU|57.00|40.97|IAR
Erzurum|TR|39.91|41.28|ERZ
Akure|NG|7.25|5.19|AKR
Asyūţ|EG|27.18|31.18|ATZ
Jambi City|ID|-1.60|103.62|PLM
Al Manşūrah|EG|31.04|31.38|PSD,CAI
Korba|IN|22.35|82.70|PAB
Bokāro|IN|23.79|85.96|IXR
Kolwezi|CD|-10.71|25.47|KWZ
Auckland|NZ|-36.85|174.76|AKL
Sukkur|PK|27.70|68.86|SKZ
Mangalore|IN|12.92|74.86|IXE
Luohe|CN|33.56|114.04|CGO
Pasay|PH|14.54|121.00|MNL
Azcapotzalco|MX|19.49|-99.19|MEX
Shymkent|KZ|42.30|69.60|CIT
Yangquan|CN|37.86|113.56|TYN
Magnitogorsk|RU|53.42|59.05|MQF
Jhānsi|IN|25.46|78.58|GWL
Florianópolis|BR|-27.60|-48.55|FLN
Wandsbek|DE|53.58|10.08|HAM
Santos|BR|-23.96|-46.33|GRU
Maturín|VE|9.75|-63.18|MUN
Thoothukudi|IN|8.77|78.13|IXM
Ardabīl|IR|38.25|48.29|ADU
Nagasaki|JP|32.75|129.88|NGS
Chaoyang|CN|41.57|120.46|CHG
Tonalá|MX|20.62|-103.23|GDL
Jeju City|KR|33.51|126.52|CJU
Panamá|PA|8.99|-79.52|PTY
Xochimilco|MX|19.25|-99.10|MEX
Szczecin|PL|53.43|14.55|SZZ
Biên Hòa|VN|10.94|106.82|SGN
Villa Nueva|GT|14.53|-90.59|GUA
Ribeirão das Neves|BR|-19.77|-44.09|CNF
Hirakata|JP|34.81|135.65|KIX
Oujda-Angad|MA|34.68|-1.91|OUD
Tanda|EG|30.79|31.00|CAI
Nellore|IN|14.45|79.99|TIR
Hsinchu|TW|24.80|120.97|TPE
Jixi|CN|45.30|130.96|JXA
Zanzibar|TZ|-6.16|39.20|ZNZ
Taoyuan City|TW|24.99|121.30|TPE
Kassala|SD|15.45|36.40|KSL
Lekki|NG|6.41|4.09|LOS
Palma|ES|39.57|2.65|PMI
Kitwe|ZM|-12.80|28.21|NLA
Nasiriyah|IQ|31.06|46.26|BSR
Tver|RU|56.86|35.90|SVO
West Jerusalem|IL|31.78|35.22|TLV
Machida|JP|35.54|139.45|HND,NRT
Yangjiang|CN|21.86|111.96|ZUH
Gifu-shi|JP|35.42|136.76|NGO,KIX
Tiruppur|IN|11.12|77.35|CJB
Keelung|TW|25.13|121.74|TPE
Al Hoceïma|MA|35.25|-3.94|NDR
Manchester|GB|53.48|-2.24|MAN
Surrey|CA|49.11|-122.83|YVR
Vila Velha|BR|-20.33|-40.29|VIX
Weifang|CN|36.71|119.10|TAO
Fujisawa|JP|35.35|139.48|HND,NRT
Ndola|ZM|-12.96|28.64|NLA
Kollam|IN|8.88|76.58|TRV
Serra|BR|-20.13|-40.31|VIX
Samsun|TR|41.28|36.34|SZF
Tallinn|EE|59.44|24.75|TLL
El Obeid|SD|13.18|30.22|EBD
Bello|CO|6.34|-75.56|MDE
Xinpu|CN|34.60|119.16|LYG
Sandakan|MY|5.84|118.12|SDK
Buraydah|SA|26.33|43.97|ELQ
Kandahār|AF|31.61|65.71|KDH
Diadema|BR|-23.69|-46.62|GRU
Comilla|BD|23.46|91.19|DAC
Samut Prakan|TH|13.60|100.60|BKK
Nampula|MZ|-15.12|39.27|APL
Bissau|GW|11.86|-15.60|OXB
Iloilo|PH|10.70|122.56|ILO
Khamis Mushait|SA|18.30|42.73|AHB
Campos dos Goytacazes|BR|-21.75|-41.33|CAW
Resistencia|AR|-27.46|-58.98|RES
Mişrātah|LY|32.38|15.09|MJI
Mauá|BR|-23.67|-46.46|GRU
Abomey-Calavi|BJ|6.45|2.36|COO
Bochum|DE|51.48|7.22|DUS
Benito Juárez|MX|19.37|-99.16|MEX
Sector 3|RO|44.42|26.17|OTP
Toyonaka|JP|34.78|135.47|KIX
Iztacalco|MX|19.40|-99.10|MEX
Betim|BR|-19.97|-44.20|CNF
Fukuyama|JP|34.48|133.37|HIJ,KIX
N’dalatando|AO|-9.30|14.91|MEG
Delmas 73|HT|18.54|-72.30|PAP
Pasto|CO|1.21|-77.28|PSO
Batman|TR|37.89|41.13|BAL
Wellington|NZ|-41.29|174.78|WLG
Las Palmas de Gran Canaria|ES|28.10|-15.41|LPA
Mazatlán|MX|23.23|-106.41|MZT
Caxias do Sul|BR|-29.17|-51.18|POA
Nizhny Tagil|RU|57.92|59.97|SVX
Irapuato|MX|20.68|-101.36|BJX,GDL
Bochum-Hordel|DE|51.50|7.18|DUS
Dezhou|CN|37.45|116.31|TNA
Krugersdorp|ZA|-26.09|27.78|JNB
Pānihāti|IN|22.69|88.37|CCU
Shibganj|BD|25.00|89.32|SPD
Toyohashi|JP|34.77|137.38|NGO,KIX
Zhoukou|CN|33.63|114.63|CGO
Laval|CA|45.57|-73.69|YUL
Huancayo|PE|-12.07|-75.20|JAU,LIM
Putian|CN|25.44|119.01|JJN
Kahramanmaraş|TR|37.58|36.93|GZT
Minato|JP|34.22|135.15|KIX
Tirana|AL|41.33|19.82|TIA
São José do Rio Preto|BR|-20.82|-49.38|SJP
Kaunas|LT|54.90|23.91|KUN
Nuevo Laredo|MX|27.48|-99.52|NLD,MTY
Zhangjiakou Shi Xuanhua Qu|CN|40.61|115.04|ZQZ,PEK
Seremban|MY|2.73|101.94|KUL
Miguel Hidalgo|MX|19.43|-99.20|MEX
Stoke-on-Trent|GB|53.00|-2.19|MAN,BHX
Pingxiang|CN|27.62|113.85|CSX
Van|TR|38.49|43.38|VAN
Abadan|IR|30.34|48.30|ABD
Fenghuang|CN|27.94|109.60|TEN
Puerto La Cruz|VE|10.21|-64.63|BLA
Brno|CZ|49.20|16.61|BRQ,PRG
Mahilyow|BY|53.92|30.34|MVQ
Natore|BD|24.41|88.99|RJH
Sector 6|RO|44.44|26.02|OTP
Canberra|AU|-35.28|149.13|CBR
Nara-shi|JP|34.69|135.80|KIX
Ahmadnagar|IN|19.09|74.74|SAG,BOM
Dhūlia|IN|20.90|74.78|ISK
Olinda|BR|-8.01|-34.86|REC
Kenitra|MA|34.26|-6.58|RBA,CMN
Bydgoszcz|PL|53.12|18.01|BZG
Kuantan|MY|3.81|103.33|KUA
Bologna|IT|44.49|11.34|BLQ,VCE
Cheonan|KR|36.81|127.15|ICN
Petare|VE|10.48|-66.81|CCS
Larkana|PK|27.56|68.21|SKZ
Al Qadarif|SD|14.03|35.38|KSL
Christchurch|NZ|-43.53|172.63|CHC
Stavropol’|RU|45.04|41.97|STW
Toyota|JP|35.08|137.15|NGO,KIX
Manukau City|NZ|-36.99|174.88|AKL
Zhaoqing|CN|23.05|112.46|CAN
Ataşehir|TR|40.98|29.12|IST,SAW
Bhāgalpur|IN|25.24|86.97|DBR
Shekhupura|PK|31.71|73.99|LHE
Carapicuíba|BR|-23.52|-46.84|GRU
Wuppertal|DE|51.26|7.15|DUS
Tamale|GH|9.40|-0.84|TML
Ulan-Ude|RU|51.83|107.61|UUD
Nagano|JP|36.65|138.18|MMJ,HND
Bobo-Dioulasso|BF|11.18|-4.30|BOY
Lublin|PL|51.25|22.57|LUZ,WAW
Huocheng|CN|44.05|80.87|YIN
Coventry|GB|52.41|-1.51|BHX
Halifax|CA|44.65|-63.57|YHZ
Anqing|CN|30.51|117.05|AQG
Taraz|KZ|42.90|71.37|DMB
San Jose del Monte|PH|14.81|121.05|MNL
Manizales|CO|5.07|-75.52|MZL,BOG
Kwangmyŏng|KR|37.48|126.87|ICN
Zanjān|IR|36.68|48.50|RAS
Iwaki|JP|37.05|140.88|FKS,NRT
Bacoor|PH|14.46|120.94|MNL
Asahikawa|JP|43.77|142.36|AKJ
Xico|MX|19.27|-98.95|MEX
Kimhae|KR|35.23|128.88|PUS
Arkhangel’sk|RU|64.54|40.54|ARH
Ambon|ID|-3.70|128.18|AMQ
Samarinda|ID|-0.49|117.15|BPN
Benito Juarez|MX|19.40|-99.16|MEX
Bilbao|ES|43.26|-2.93|BIO
Santiago del Estero|AR|-27.80|-64.26|SDE
Takatsuki|JP|34.85|135.62|KIX
Thessaloníki|GR|40.64|22.93|SKG
Villahermosa|MX|17.99|-92.93|VSA
Barinas|VE|8.62|-70.21|BNS
Neiva|CO|2.93|-75.28|NVA
Ciudad General Escobedo|MX|25.80|-100.32|MTY
Okazaki|JP|34.95|137.17|NGO,KIX
Bandar Abbas|IR|27.19|56.28|BND
Ras Al Khaimah City|AE|25.79|55.94|DXB
Anshun|CN|26.25|105.93|KWE
Suita|JP|34.76|135.52|KIX
Wakayama|JP|34.23|135.17|KIX
Hualien City|TW|23.98|121.60|HUN,TPE
Lapu-Lapu City|PH|10.31|123.95|CEB
Punāsa|IN|22.24|76.39|IDR
Diepsloot|ZA|-25.93|28.01|JNB
Muzaffarnagar|IN|29.47|77.70|DED,DEL
Florence|IT|43.78|11.25|FLR
Sanandaj|IR|35.31|47.00|SDG
Latur|IN|18.40|76.57|LTU
Campina Grande|BR|-7.23|-35.88|CPV
Etobicoke|CA|43.65|-79.57|YYZ
Camagüey|CU|21.38|-77.92|CMW
London|CA|42.98|-81.23|YXU,YYZ
Chifeng|CN|42.27|118.96|CIF
Hŭngnam|KP|39.83|127.62|DSO
Nur-Sultan|KZ|51.18|71.45|NQZ
Sector 2|RO|44.45|26.13|OTP
Taihecun|CN|45.76|130.85|JXA
Doha|QA|25.29|51.53|DOH
Turmero|VE|10.23|-67.47|VLN
Kurgan|RU|55.45|65.33|KRO
Rangpur|BD|25.75|89.25|SPD
Bhimbar|PK|32.97|74.08|SKT
Vitebsk|BY|55.19|30.20|MVQ
Iligan|PH|8.23|124.24|CGY
Soledad|CO|10.92|-74.76|BAQ
Shiqi|CN|22.52|113.39|SZX,CAN
Piracicaba|BR|-22.73|-47.65|VCP,GRU
Zürich|CH|47.37|8.55|ZRH
Kūkatpalli|IN|17.48|78.41|HYD
Jhang Sadr|PK|31.27|72.32|LYP
Arusha|TZ|-3.37|36.68|JRO
Ambattūr|IN|13.10|80.16|MAA
Kōriyama|JP|37.40|140.38|SDJ,NRT
Plovdiv|BG|42.15|24.75|PDV
Celaya|MX|20.52|-100.82|QRO
Chitungwiza|ZW|-18.01|31.08|HRE
Kashiwa|JP|35.86|139.98|HND,NRT
Latakia|SY|35.53|35.79|ALP
Aksu|CN|41.18|80.28|AKU
Serekunda|GM|13.44|-16.68|BJL
Tokorozawa|JP|35.80|139.47|HND,NRT
Corrientes|AR|-27.47|-58.83|RES
Kaluga|RU|54.53|36.28|VKO
Macapá|BR|0.04|-51.07|MCP
Cuernavaca|MX|18.93|-99.23|MEX
Nice|FR|43.70|7.27|NCE
Kaesŏng|KP|37.97|126.55|WOS
Ciudad Bolívar|VE|8.13|-63.54|PZO
Kawagoe|JP|35.91|139.49|HND,NRT
Tungi|BD|23.89|90.40|DAC
Krasnogvargeisky|RU|59.97|30.48|LED
Randburg|ZA|-26.09|28.00|JNB
Bellary|IN|15.14|76.92|KJB
Itaquaquecetuba|BR|-23.49|-46.35|GRU
Kochi|JP|33.55|133.53|KCZ,KIX
Sunderland|GB|54.90|-1.38|NCL,EDI
Bauru|BR|-22.31|-49.06|JTC
San José|CR|9.93|-84.08|SJO
Alicante|ES|38.35|-0.48|ALC
Takamatsu|JP|34.33|134.05|TAK,KIX
Tieling|CN|42.29|123.84|SHE
Qazvin|IR|36.27|50.00|PYK
Muzaffarpur|IN|26.12|85.39|DBR
Kāmārhāti|IN|22.67|88.37|CCU
Tepic|MX|21.51|-104.90|TPQ,GDL
Wad Medani|SD|14.40|33.52|KRT
Jincheng|CN|35.50|112.83|LYA
Montes Claros|BR|-16.73|-43.86|MOC
Bielefeld|DE|52.03|8.53|PAD,DUS
Bujumbura|BI|-3.38|29.36|BJM
Mandaue City|PH|10.32|123.92|CEB
Khorramshahr|IR|30.44|48.18|ABD
Mathura|IN|27.50|77.67|DXN,DEL
Khorramabad|IR|33.49|48.36|KHD
Soyapango|SV|13.71|-89.14|SAL
Patiāla|IN|30.34|76.39|IXC
Wŏnsan|KP|39.15|127.44|WOS
Brent|GB|51.55|-0.30|LHR,LGW,STN
Pavlodar|KZ|52.28|76.97|PWQ
Córdoba|ES|37.89|-4.77|ODB,AGP
Chānda|IN|19.95|79.30|NAG
Canoas|BR|-29.92|-51.18|POA
Sochi|RU|43.60|39.73|AER
Chongjin|KP|41.80|129.78|RGO
Yanji|CN|42.91|129.51|YNJ
Bhīlwāra|IN|25.35|74.64|UDR
Tétouan|MA|35.58|-5.37|TTU
Mogi das Cruzes|BR|-23.52|-46.19|GRU
Toyama|JP|36.70|137.22|KMQ
Piura|PE|-5.19|-80.63|PIU
Birkenhead|GB|53.39|-3.01|MAN
Thrissur|IN|10.52|76.22|COK
Brahmapur|IN|19.31|84.79|BBI
São Vicente|BR|-23.96|-46.39|GRU
Suizhou|CN|31.71|113.36|XFN
Posadas|AR|-27.37|-55.90|PSS
Al ‘Amārah|IQ|31.84|47.14|BSR
Volzhskiy|RU|48.79|44.78|VOG
Ixtapaluca|MX|19.32|-98.88|MEX
Villavicencio|CO|4.14|-73.63|BOG
Jundiaí|BR|-23.19|-46.88|GRU
San Miguelito|PA|9.05|-79.47|PTY
Ciudad del Este|PY|-25.51|-54.61|AGT
Pelotas|BR|-31.77|-52.34|PET
Shāhjānpur|IN|27.88|79.91|BEK
Akita|JP|39.72|140.12|AXT
Thiès|SN|14.79|-16.93|DSS
Maroua|CM|10.59|14.32|MVR
Morón|AR|-34.65|-58.62|EZE
Anápolis|BR|-16.33|-48.95|GYN
Shimoga|IN|13.93|75.57|IXE
Samarkand|UZ|39.65|66.96|SKD
Murmansk|RU|68.98|33.09|MMK
Islington|GB|51.54|-0.10|LHR,LGW,STN
Holguín|CU|20.89|-76.26|HOG
Ust-Kamenogorsk|KZ|49.97|82.61|UKK
Ad Dīwānīyah|IQ|31.99|44.93|NJF
Shangrao|CN|28.45|117.94|SQD
Mataram|ID|-8.58|116.12|LOP
Andijon|UZ|40.78|72.34|AZN
Reading|GB|51.46|-0.97|LHR,LGW,STN
Iaşi|RO|47.17|27.60|IAS
Valladolid|ES|41.66|-4.72|VLL,MAD
New Delhi|IN|28.64|77.22|DEL
Koshigaya|JP|35.89|139.79|HND,NRT
Vladikavkaz|RU|43.04|44.67|GRV
Hrodna|BY|53.69|23.83|BQT
Katowice|PL|50.26|19.03|KTW
Rohtak|IN|28.89|76.59|DEL
Baicheng|CN|45.61|122.82|DBC
Chimbote|PE|-9.09|-78.58|CHM
Cluj-Napoca|RO|46.77|23.60|CLJ
Calamba|PH|14.21|121.17|MNL
Bauchi|NG|10.31|9.84|BCU
Cherepovets|RU|59.13|37.90|CEE
Armenia|CO|4.53|-75.68|AXM,BOG
Al Kūt|IQ|32.51|45.82|NJF
Timişoara|RO|45.75|21.23|TSR
Vologda|RU|59.22|39.88|CEE
Şişli|TR|41.06|28.99|IST,SAW
Kingston upon Hull|GB|53.74|-0.34|LBA,MAN
Soacha|CO|4.58|-74.22|BOG
Temara|MA|33.93|-6.91|CMN
Preston|GB|53.76|-2.70|MAN
Ganja|AZ|40.68|46.36|GNJ
Lianshan|CN|40.76|120.85|JNZ
Denizli|TR|37.77|29.09|DNZ
Ikeja|NG|6.60|3.34|LOS
Bonn|DE|50.73|7.10|DUS
Ostrava|CZ|49.83|18.28|OSR
Varna|BG|43.22|27.92|VAR
Vitória|BR|-20.32|-40.34|VIX
Wusong|CN|30.95|117.78|AQG
Iligan City|PH|8.25|124.40|CGY
Cusco|PE|-13.52|-71.97|CUZ
Maringá|BR|-23.43|-51.94|MGF
Miyazaki|JP|31.92|131.42|KMI
Percut|ID|3.63|98.86|KNO
Pucallpa|PE|-8.38|-74.55|PCL
Jingdezhen|CN|29.29|117.21|JDZ
Guarujá|BR|-23.99|-46.26|GRU
Sariwŏn|KP|38.51|125.76|FNJ
Vladimir|RU|56.14|40.40|IWA
Antofagasta|CL|-23.65|-70.40|ANF
Botshabelo|ZA|-29.27|26.73|BFN
Bengkulu|ID|-3.80|102.27|BKS
Butuan|PH|8.95|125.54|BXU
Tampico|MX|22.29|-97.88|TAM
Oshawa|CA|43.90|-78.85|YYZ
Cabuyao|PH|14.27|121.13|MNL
Chita|RU|52.03|113.50|HTA
Newcastle|AU|-32.93|151.78|NTL,SYD
Valledupar|CO|10.46|-73.25|VUP
Biskra|DZ|34.85|5.73|BSK
Mannheim|DE|49.49|8.47|FRA
Irbid|JO|32.56|35.85|ADJ
Tumkūr|IN|13.34|77.10|BLR
Chinju|KR|35.19|128.08|PUS
Newport|GB|51.59|-3.00|BRS
Tawau|MY|4.24|117.89|TWU
Shengli|CN|37.46|118.49|DOY
Fīrozābād|IN|27.15|78.40|AGR,DEL
Al Fayyūm|EG|29.31|30.84|SPX,CAI
Porto Velho|BR|-8.76|-63.90|PVH
San Salvador de Jujuy|AR|-24.19|-65.30|JUJ
Brakpan|ZA|-26.24|28.37|JNB
Mandaluyong City|PH|14.58|121.04|MNL
Nizāmābād|IN|18.67|78.10|NDC
Kulti|IN|23.73|86.84|RDP
Ciudad Victoria|MX|23.74|-99.15|CVM
Tláhuac|MX|19.29|-99.01|MEX
Franca|BR|-20.54|-47.40|RAO
Rājahmundry|IN|17.01|81.78|RJA
Craiova|RO|44.32|23.80|CRA,OTP
Constanţa|RO|44.18|28.63|CND,OTP
Saransk|RU|54.18|45.17|SKX
Mazār-e Sharīf|AF|36.71|67.11|MZR
Barddhamān|IN|23.26|87.86|CCU
Malmö|SE|55.61|13.00|MMX
Gujrat|PK|32.57|74.08|SKT
Naha|JP|26.22|127.68|OKA
Brest|BY|52.10|23.69|BQT
Mardan|PK|34.20|72.05|PEW
Surgut|RU|61.25|73.42|SGC
Swansea|GB|51.62|-3.94|BRS
Xinyuan|CN|43.43|83.25|NLT
Yangshuo|CN|24.78|110.49|KWL
Kyzylorda|KZ|44.85|65.51|KZO
George Town|MY|5.41|100.34|PEN
Biñan|PH|14.34|121.08|MNL
Malir Cantonment|PK|24.94|67.21|KHI
Winejok|SS|9.01|27.57|WUU
Batikent|TR|39.97|32.73|ESB
Mérida|VE|8.59|-71.16|VIG
Angeles City|PH|15.15|120.58|MNL
Bradford|GB|53.79|-1.75|MAN
Santol|PH|15.16|120.57|MNL
Ciudad Obregón|MX|27.49|-109.94|CEN
Kasugai|JP|35.25|136.97|NGO,KIX
Jember|ID|-8.17|113.70|MLG
Aomori|JP|40.82|140.73|AOJ
Ōtsu|JP|35.00|135.87|KIX
Bārāsat|IN|22.72|88.48|CCU
Elazığ|TR|38.67|39.22|EZS
Okanagan|CA|50.36|-119.35|YLW
Vigo|ES|42.23|-8.72|SCQ
Akashi|JP|34.66|135.01|KIX
Bāli|IN|22.65|88.34|CCU
Hisar|IN|29.15|75.72|HSS,DEL
Rāmpur|IN|28.81|79.03|MZS,DEL
Yokkaichi|JP|34.97|136.62|NGO,KIX
Yeosu|KR|34.76|127.66|RSU
Southend-on-Sea|GB|51.54|0.71|LHR,LGW,STN
Morioka|JP|39.70|141.15|HNA
Viña del Mar|CL|-33.02|-71.55|SCL
Fukushima|JP|37.75|140.47|SDJ
Galaţi|RO|45.44|28.05|CND,OTP
Blumenau|BR|-26.92|-49.07|NVT
Greater Noida|IN|28.50|77.54|DEL
Noida|IN|28.58|77.33|DEL
Foz do Iguaçu|BR|-25.55|-54.59|IGU
Al Hufūf|SA|25.36|49.59|HOF
Kākināda|IN|16.96|82.24|RJA
Pānīpat|IN|29.39|76.97|DEL
Semey|KZ|50.43|80.27|PLX
Makurdi|NG|7.73|8.52|MDI
Wollongong|AU|-34.42|150.89|SYD
Ponta Grossa|BR|-25.09|-50.16|PGZ
Minna|NG|9.62|6.55|ABV
Białystok|PL|53.13|23.16|SZY,WAW
Mbeya|TZ|-8.90|33.45|MBI
Mueang Nonthaburi|TH|13.86|100.51|BKK
Gumi|KR|36.11|128.34|TAE
Tambov|RU|52.73|41.44|VOZ
Catania|IT|37.49|15.07|CTA
Al Mubarraz|SA|25.41|49.59|HOF
Bafoussam|CM|5.48|10.42|DLA
Kasur|PK|31.12|74.45|LHE
Utrecht|NL|52.09|5.12|AMS
Xiuying|CN|20.00|110.29|HAK
Paulista|BR|-7.94|-34.87|REC
Al Ḩillah|IQ|32.46|44.42|NJF
Limeira|BR|-22.56|-47.40|VCP,GRU
Parbhani|IN|19.27|76.77|NDC
Victoria|CA|48.44|-123.35|YVR
Beihai|CN|21.48|109.10|BHY
Huizhou|CN|23.11|114.42|SZX,CAN
Zeytinburnu|TR|40.99|28.90|IST,SAW
Tsuen Wan|HK|22.37|114.11|HKG
Sétif|DZ|36.19|5.41|BJA
Safi|MA|32.30|-9.24|ESU,CMN
Sinŭiju|KP|40.10|124.40|FNJ
Sector 4|RO|44.38|26.12|OTP
Huế|VN|16.46|107.60|HUI
Darbhanga|IN|26.15|85.90|DBR
Marienthal|DE|53.57|10.08|HAM
Adapazarı|TR|40.78|30.40|SAW
Sultanbeyli|TR|40.96|29.27|IST,SAW
Viamão|BR|-30.08|-51.02|POA
Zagazig|EG|30.59|31.50|CAI
Kuala Terengganu|MY|5.33|103.14|TGG
Ismailia|EG|30.60|32.27|PSD,CAI
Alto Barinas|VE|8.59|-70.23|BNS
Dihok|IQ|36.87|42.99|EBL
Karlsruhe|DE|49.01|8.40|FKB,FRA
Port Moresby|PG|-9.48|147.15|POM
Ichihara|JP|35.52|140.08|HND,NRT
Iksan|KR|35.94|126.95|KUV,ICN
Nha Trang|VN|12.25|109.19|CXR
Suzano|BR|-23.54|-46.31|GRU
Alwar|IN|27.56|76.63|JAI,DEL
Cainta|PH|14.58|121.12|MNL
Pétionville|HT|18.51|-72.29|PAP
Maebashi|JP|36.40|139.08|MMJ,HND
Bilāspur|IN|22.08|82.16|PAB
Logan City|AU|-27.64|153.11|BNE
Valparaíso|CL|-33.04|-71.63|SCL
Palu|ID|-0.91|119.87|PLW
Kupang|ID|-10.17|123.61|KOE
Itagüí|CO|6.18|-75.60|MDE
Nicolás Romero|MX|19.64|-99.31|MEX
Gebze|TR|40.80|29.43|IST,SAW
Narsingdi|BD|23.92|90.72|DAC
Batna|DZ|35.56|6.17|BLJ
Chuzhou|CN|32.32|118.30|NKG
Merkezefendi|TR|37.81|29.04|DNZ
Ichinomiya|JP|35.30|136.80|NGO,KIX
Tacna|PE|-18.01|-70.25|TCQ
Hamburg-Nord|DE|53.59|9.98|HAM
Mingora|PK|34.78|72.36|PEW
Ensenada|MX|31.87|-116.60|TIJ
Efon-Alaaye|NG|7.66|4.92|AKR
Yoshkar-Ola|RU|56.64|47.89|CSY
Santa Teresa del Tuy|VE|10.23|-66.66|CCS
Windsor|CA|42.30|-83.02|YQG
Coacalco|MX|19.63|-99.11|MEX
Ilesa|NG|7.63|4.74|ILR,LOS
Kostroma|RU|57.77|40.93|IAR
Gijón|ES|43.54|-5.66|OVD
Bari|IT|41.12|16.87|BRI
Khomeynī Shahr|IR|32.69|51.54|IFN
Sfax|TN|34.74|10.76|DJE
Nantes|FR|47.22|-1.55|NTE
Cuenca|EC|-2.90|-79.00|CUE
Owo|NG|7.20|5.59|AKR
Bahía Blanca|AR|-38.72|-62.27|BHI
Sukabumi|ID|-6.92|106.93|CGK
Braşov|RO|45.65|25.61|GHV,OTP
Komsomolsk-on-Amur|RU|50.55|137.01|KXK
Hakodate|JP|41.78|140.74|HKD
Bab Ezzouar|DZ|36.73|3.18|ALG
Mokolo|CM|10.74|13.80|MVR
Caucaia|BR|-3.74|-38.65|FOR
Strasbourg|FR|48.58|7.75|SXB
Belfast|GB|54.60|-5.93|BFS
Kashgar|CN|39.47|75.99|KHG
Ramadi|IQ|33.42|43.31|BGW
Ichalkaranji|IN|16.69|74.46|KLH
Ibaraki|JP|34.82|135.57|KIX
Yao|JP|34.62|135.60|KIX
Herāt|AF|34.35|62.20|HEA
Guantánamo|CU|20.14|-75.21|SCU
Nal’chik|RU|43.50|43.62|MRV
Baguio|PH|16.42|120.59|CYZ
Petrópolis|BR|-22.50|-43.18|GIG
Ar Rayyān|QA|25.29|51.42|DOH
Wiesbaden|DE|50.08|8.25|FRA
Montería|CO|8.75|-75.88|MTR
Ljubljana|SI|46.05|14.51|LJU
Hafar Al-Batin|SA|28.43|45.97|AQI
Kakogawachō-honmachi|JP|34.77|134.83|KIX
Sector 5|RO|44.39|26.07|OTP
Tasikmalaya|ID|-7.33|108.22|KJT
Bijapur|IN|16.82|75.72|KLH
Linyi|CN|35.06|118.34|LYI
Derby|GB|52.92|-1.48|MAN,BHX
San Pedro|PH|14.36|121.05|MNL
Münster|DE|51.96|7.63|DUS
Gelsenkirchen|DE|51.51|7.10|DUS
Mokpo|KR|34.81|126.39|MWX
Santa Catarina|MX|25.67|-100.46|MTY
Russeifa|JO|32.02|36.05|ADJ
Windhoek|NA|-22.56|17.08|WDH
Kafr ad Dawwār|EG|31.13|30.13|HBE,CAI
Tokushima|JP|34.07|134.57|KIX
Haifa|IL|32.82|34.99|TLV
Sterlitamak|RU|53.62|55.95|UFA
Ha'il|SA|27.52|41.69|HAS
Eixample|ES|41.39|2.16|BCN
Bagerhat|BD|22.66|89.79|BZL
Chengzhong|CN|30.94|113.55|WUH
Wuzhou|CN|23.48|111.32|WUZ,CAN
Hulan Ergi|CN|47.20|123.63|NDG
Aizawl|IN|23.73|92.72|AJL
Aachen|DE|50.78|6.08|DUS
Sumqayıt|AZ|40.59|49.67|GYD
Mantampay|PH|8.17|124.22|CGY
Petrozavodsk|RU|61.78|34.35|PES
El Daein|SD|11.46|26.13|UYL
Umuahia|NG|5.52|7.49|PHC
Uruapan|MX|19.41|-102.06|UPN,GDL
Mianyang|CN|31.47|104.68|MIG
Sivas|TR|39.75|37.02|VAS
Witbank|ZA|-25.87|29.23|JNB
Aktobe|KZ|50.28|57.21|AKX
Paraná|AR|-31.73|-60.53|PRA
Jālna|IN|19.84|75.89|IXU
Lal Bahadur Nagar|IN|17.35|78.56|HYD
Mönchengladbach|DE|51.19|6.44|DUS
Markham|CA|43.87|-79.27|YYZ
Dewas|IN|22.97|76.06|IDR
Sincelejo|CO|9.30|-75.40|CZU
Tongliao|CN|43.61|122.27|TGO
Uberaba|BR|-19.75|-47.93|UBA
Plymouth|GB|50.37|-4.14|NQY,BRS
Baranagar|IN|22.64|88.38|CCU
Aral|CN|40.54|81.27|AKU
Nakuru|KE|-0.31|36.07|NYK,NBO
Cần Thơ|VN|10.04|105.79|VCA
Augsburg|DE|48.37|10.90|MUC
Hiratsuka|JP|35.33|139.34|HND
Gajuwaka|IN|17.70|83.22|VTZ
Jiujiang|CN|29.70|116.00|KHN
Popayán|CO|2.44|-76.61|PPN
Najrān|SA|17.49|44.13|EAM
Mukalla|YE|14.54|49.12|RIY
Luton|GB|51.88|-0.42|LHR,LGW,STN
Pekalongan|ID|-6.89|109.68|SRG
Cumaná|VE|10.45|-64.18|PMV
Satna|IN|24.58|80.83|REW
Rio Branco|BR|-9.97|-67.81|RBR
Etāwah|IN|26.78|79.02|GWL
Gómez Palacio|MX|25.57|-103.50|TRC
Cascavel|BR|-24.96|-53.46|CAC
L'Hospitalet de Llobregat|ES|41.36|2.10|BCN
Ondo|NG|7.09|4.84|AKR,LOS
Chimoio|MZ|-19.12|33.48|VPY
Espoo|FI|60.21|24.65|HEL
Latina|ES|40.39|-3.75|MAD
Los Mochis|MX|25.79|-109.00|LMM
Bratsk|RU|56.13|101.61|BTK
Pachuca de Soto|MX|20.12|-98.73|MEX
Tarsus|TR|36.92|34.89|COV
Sari|IR|36.56|53.06|SRY
Durg|IN|21.19|81.28|RPR
Oaxaca|MX|17.07|-96.72|OAX
Soledad de Graciano Sánchez|MX|22.19|-100.94|SLP
Turpan|CN|42.95|89.18|TLQ
Ikot Ekpene|NG|5.18|7.71|PHC
Heze|CN|35.24|115.47|HZA
Yamagata|JP|38.23|140.37|SDJ
Cirebon|ID|-6.71|108.56|KJT
Novo Hamburgo|BR|-29.68|-51.13|POA
Cox’s Bāzār|BD|21.44|92.01|CGP
Gdynia|PL|54.52|18.53|GDN
Carabanchel|ES|40.39|-3.72|MAD
Naihāti|IN|22.89|88.42|CCU
Vitória da Conquista|BR|-14.87|-40.84|VDC
Laohekou|CN|32.39|111.67|XFN
Talcahuano|CL|-36.72|-73.12|CCP
Richards Bay|ZA|-28.78|32.04|RCB,DUR
Wolverhampton|GB|52.59|-2.12|MAN,BHX
El Fasher|SD|13.63|25.35|ELF
Woodlands|SG|1.44|103.79|SIN
Thiès Nones|SN|14.78|-16.97|DSS
Dire Dawa|ET|9.59|41.87|DIR
Floridablanca|CO|7.06|-73.09|BGA
Suihua|CN|46.64|127.00|HRB
Barueri|BR|-23.51|-46.88|GRU
Borūjerd|IR|33.90|48.75|KHD
Eimsbüttel|DE|53.57|9.96|HAM
Liupanshui|CN|26.59|104.83|LPF
Qarchak|IR|35.43|51.58|THR
Santiago de Surco|PE|-12.14|-77.01|LIM
Taubaté|BR|-23.03|-45.56|SJK,GRU
Nanyang|CN|32.99|112.53|XFN
San Fernando|PH|15.03|120.68|MNL
Morogoro|TZ|-6.82|37.66|DAR
Governador Valadares|BR|-18.85|-41.95|GVR
Tirupati|IN|13.64|79.42|TIR,BLR
Banda Aceh|ID|5.54|95.33|BTJ
Wafangdian|CN|39.62|122.01|DLC
Sonīpat|IN|28.99|77.02|DEL
Santa Clara|CU|22.41|-79.96|SNU
Iwo|NG|7.64|4.18|ILR,LOS
Libertad|PH|8.94|125.50|BXU
Gombe|NG|10.29|11.17|GMO
Altona|DE|53.55|9.93|HAM
Āvadi|IN|13.11|80.11|MAA
Praia Grande|BR|-24.01|-46.40|GRU
Port-de-Paix|HT|19.94|-72.83|CAP
Colonia del Valle|MX|19.39|-99.16|MEX
Niš|RS|43.32|21.90|INI
Porto|PT|41.15|-8.61|OPO
City of Westminster|GB|51.50|-0.14|LHR,LGW,STN
Vanderbijlpark|ZA|-26.71|27.84|JNB
Southampton|GB|50.90|-1.40|LHR,LGW
A Coruña|ES|43.37|-8.40|SCQ
Puente de Vallecas|ES|40.39|-3.66|MAD
Musaffah|AE|24.36|54.48|AUH
Gatineau|CA|45.48|-75.70|YOW
Blackpool|GB|53.82|-3.05|MAN
Vaughan|CA|43.84|-79.50|YYZ
Århus|DK|56.16|10.21|AAR,CPH
Sant Martí|ES|41.42|2.20|BCN
Gasteiz / Vitoria|ES|42.85|-2.67|BIO
Granada|ES|37.19|-3.61|GRX,AGP
Kitchener|CA|43.43|-80.51|YYZ
Centurion|ZA|-25.86|28.19|JNB
Gent|BE|51.05|3.72|BRU
Elche|ES|38.26|-0.70|ALC
Milton Keynes|GB|52.04|-0.76|LHR,STN,BHX
Longueuil|CA|45.53|-73.52|YUL
Uitenhage|ZA|-33.76|25.40|PLZ
Ciudad Lineal|ES|40.45|-3.65|MAD
Bexley|GB|51.44|0.15|LHR,LGW,STN
Nassau|BS|25.06|-77.34|NAS
Geelong|AU|-38.15|144.36|MEL
Roodepoort|ZA|-26.16|27.87|JNB
Oviedo|ES|43.36|-5.84|OVD
Santa Cruz de Tenerife|ES|28.47|-16.25|TFN
Graz|AT|47.07|15.45|GRZ,VIE
Fuencarral-El Pardo|ES|40.50|-3.73|MAD
Badalona|ES|41.45|2.25|BCN
Hobart|AU|-42.88|147.33|HBA
Northampton|GB|52.25|-0.88|LHR,STN,BHX
Archway|GB|51.57|-0.13|LHR,LGW,STN
Bergen|NO|60.39|5.32|BGO
Norwich|GB|52.63|1.30|NWI,STN
Cartagena|ES|37.61|-0.99|RMU
Terrassa|ES|41.57|2.02|BCN
Eindhoven|NL|51.44|5.48|EIN,AMS
North Shore|NZ|-36.80|174.75|AKL
Jerez de la Frontera|ES|36.69|-6.14|SVQ,AGP
Sabadell|ES|41.54|2.11|BCN
Móstoles|ES|40.32|-3.86|MAD
Linz|AT|48.31|14.29|LNZ,VIE
Alcalá de Henares|ES|40.48|-3.36|MAD
Burnaby|CA|49.27|-122.95|YVR
Tampere|FI|61.50|23.79|TMP,HEL
Favoriten|AT|48.16|16.38|VIE
Charleroi|BE|50.41|4.44|BRU
Ladner|CA|49.09|-123.08|YVR
Tilburg|NL|51.56|5.09|AMS
Dudley|GB|52.50|-2.08|MAN,BHX
Saskatoon|CA|52.13|-106.67|YXE
Pamplona|ES|42.82|-1.64|PNA
Fuenlabrada|ES|40.28|-3.79|MAD
Aberdeen|GB|57.14|-2.10|ABZ,EDI
Townsville|AU|-19.27|146.81|TSV
Portsmouth|GB|50.80|-1.09|LHR,LGW
Newcastle upon Tyne|GB|54.97|-1.61|NCL,EDI
Cork|IE|51.90|-8.47|ORK,SNN
Vantaa|FI|60.29|25.04|HEL
Paarl|ZA|-33.73|18.98|CPT
Almería|ES|36.84|-2.46|LEI,AGP
Sutton|GB|51.35|-0.20|LHR,LGW,STN
Donaustadt|AT|48.23|16.46|VIE
Springs|ZA|-26.25|28.40|JNB
Leganés|ES|40.33|-3.76|MAD
Swindon|GB|51.56|-1.78|LHR,BRS
Richmond Hill|CA|43.87|-79.44|YYZ
Donostia / San Sebastián|ES|43.31|-1.97|BIO
Genève|CH|46.20|6.15|GVA
Sants-Montjuïc|ES|41.37|2.15|BCN
Santander|ES|43.46|-3.80|BIO
Liège|BE|50.63|5.57|BRU
Carletonville|ZA|-26.36|27.40|JNB
Barrie|CA|44.40|-79.67|YYZ
Richmond|CA|49.17|-123.14|YVR
Groningen|NL|53.22|6.57|GRQ,AMS
Crawley|GB|51.11|-0.18|LHR,LGW,STN
Castelló de la Plana|ES|39.99|-0.05|VLC
Nepean|CA|45.34|-75.72|YOW
Burgos|ES|42.34|-3.70|VIT,MAD
Klerksdorp|ZA|-26.85|26.67|HLA,JNB
Amadora|PT|38.75|-9.23|LIS
Ipswich|GB|52.06|1.16|STN
Almere Stad|NL|52.37|5.21|AMS
Regina|CA|50.45|-104.62|YQR
Turku|FI|60.45|22.27|TKU,HEL
Wigan|GB|53.54|-2.64|MAN
Croydon|GB|51.38|-0.10|LHR,LGW,STN
Midrand|ZA|-25.99|28.13|JNB
Walsall|GB|52.59|-1.98|MAN,BHX
Mansfield|GB|53.13|-1.20|MAN,BHX
Oxford|GB|51.75|-1.26|LHR,BHX,LTN
Albacete|ES|38.99|-1.86|VLC
Horta-Guinardó|ES|41.42|2.17|BCN
Alcorcón|ES|40.35|-3.82|MAD
Breda|NL|51.59|4.78|AMS
Getafe|ES|40.31|-3.73|MAD
Nou Barris|ES|41.44|2.18|BCN
Oakville|CA|43.45|-79.68|YYZ
Warrington|GB|53.39|-2.58|MAN
Basel|CH|47.56|7.57|ZRH
Burlington|CA|43.39|-79.84|YYZ
Slough|GB|51.51|-0.60|LHR,LGW,STN
Bournemouth|GB|50.72|-1.88|BRS
Peterborough|GB|52.57|-0.25|STN,LTN
Floridsdorf|AT|48.25|16.40|VIE
Hortaleza|ES|40.47|-3.64|MAD
Nijmegen|NL|51.84|5.85|AMS
Cambridge|GB|52.20|0.12|LHR,STN,LTN
Doncaster|GB|53.52|-1.13|MAN
Greater Sudbury|CA|46.49|-80.99|YSB
San Blas-Canillejas|ES|40.44|-3.62|MAD
Westonaria|ZA|-26.32|27.65|JNB
Salamanca|ES|40.97|-5.66|SLM,MAD
Tetuán de las Victorias|ES|40.46|-3.70|MAD
Middelburg|ZA|-25.78|29.46|JNB
York|GB|53.96|-1.08|LBA,MAN
Enschede|NL|52.22|6.90|GRQ,AMS
Salzburg|AT|47.80|13.04|SZG
Cairns|AU|-16.92|145.77|CNS
Hamilton|NZ|-37.78|175.28|AKL
Logroño|ES|42.47|-2.45|RJL
Abbotsford|CA|49.06|-122.25|YVR
La Laguna|ES|28.49|-16.32|TFN
Poole|GB|50.71|-1.98|BRS
Gloucester|GB|51.87|-2.24|BHX,BRS
Vryheid|ZA|-27.77|30.79|MZQ,DUR
City Center|ES|40.42|-3.70|MAD
Burnley|GB|53.80|-2.23|MAN
Uppsala|SE|59.86|17.64|ARN
Huddersfield|GB|53.65|-1.78|MAN
Huelva|ES|37.27|-6.94|SVQ
Arganzuela|ES|40.40|-3.70|MAD
Badajoz|ES|38.88|-6.97|BJZ
Telford|GB|52.68|-2.45|MAN,BHX
Sarrià-Sant Gervasi|ES|41.40|2.14|BCN
Sant Andreu|ES|41.44|2.19|BCN
Dundee|GB|56.47|-2.97|EDI
Haarlem|NL|52.38|4.64|AMS
Trondheim|NO|63.43|10.40|TRD
Blackburn|GB|53.75|-2.48|MAN
Chamberí|ES|40.43|-3.70|MAD
Odense|DK|55.40|10.39|ODE,CPH
Orkney|ZA|-26.98|26.67|HLA,JNB
Spanish Town|JM|17.99|-76.96|KIN
Basildon|GB|51.57|0.46|LHR,LGW,STN
Saguenay|CA|48.42|-71.07|YBG
Middlesbrough|GB|54.58|-1.23|NCL,MAN
Kimberley|ZA|-28.73|24.76|KIM
Yuen Long Kau Hui|HK|22.45|114.03|HKG
eMbalenhle|ZA|-26.53|29.07|JNB
Arnhem|NL|51.98|5.91|AMS
Bolton|GB|53.58|-2.43|MAN
Usera|ES|40.39|-3.70|MAD
Nigel|ZA|-26.43|28.48|JNB
Tarragona|ES|41.12|1.25|BCN
Mpumalanga|ZA|-29.81|30.64|DUR
Zaanstad|NL|52.45|4.81|AMS
Coquitlam|CA|49.28|-122.78|YVR
Chamartín|ES|40.46|-3.68|MAD
Amersfoort|NL|52.16|5.39|AMS
Sollentuna|SE|59.43|17.95|ARN
Stockport|GB|53.41|-2.16|MAN
Brighton|GB|50.83|-0.14|LHR,LGW
Bhisho|ZA|-32.85|27.44|ELS
Apeldoorn|NL|52.21|5.97|AMS
Lleida|ES|41.62|0.62|REU,BCN
West Bromwich|GB|52.52|-1.99|MAN,BHX
Marbella|ES|36.52|-4.89|AGP
's-Hertogenbosch|NL|51.70|5.30|AMS
León|ES|42.60|-5.57|LEN
Grimsby|GB|53.57|-0.08|HUY,MAN
Randfontein|ZA|-26.18|27.70|JNB
Hastings|GB|50.86|0.57|LGW
High Wycombe|GB|51.63|-0.75|LHR,LGW,STN
Hoofddorp|NL|52.30|4.69|AMS
Innsbruck|AT|47.26|11.39|INN
St. Catharines|CA|43.17|-79.24|YYZ
Toowoomba|AU|-27.56|151.95|WTB,BNE
Sherbrooke|CA|45.40|-71.90|YHU,YUL
Darwin|AU|-12.46|130.84|DRW
Oulu|FI|65.01|25.47|OUL
Worcester|ZA|-33.65|19.45|CPT
Södermalm|SE|59.31|18.08|ARN
Villaverde|ES|40.35|-3.70|MAD
Cadiz|ES|36.53|-6.29|XRY,AGP
Lévis|CA|46.80|-71.18|YQB
Retiro|ES|40.41|-3.68|MAD
Watford|GB|51.66|-0.40|LHR,LGW,STN
Saint Peters|GB|51.37|1.42|SEN,STN
Kelowna|CA|49.88|-119.49|YLW
Rustenburg|ZA|-25.67|27.24|HLA,JNB
Polokwane|ZA|-23.90|29.47|PTG
Potchefstroom|ZA|-26.72|27.10|HLA,JNB
Dos Hermanas|ES|37.28|-5.92|SVQ,AGP
Virginia|ZA|-28.10|26.87|BFN
Brits|ZA|-25.63|27.78|JNB
Maastricht|NL|50.85|5.69|MST,AMS
Aalborg|DK|57.05|9.92|AAL
Burton upon Trent|GB|52.81|-1.64|MAN,BHX
Colchester|GB|51.89|0.90|STN,LTN
Mataró|ES|41.54|2.44|BCN
Bern|CH|46.95|7.45|BRN,ZRH
Stavanger|NO|58.97|5.73|SVG
Alberton|ZA|-26.27|28.12|JNB
Gràcia|ES|41.40|2.16|BCN
Braga|PT|41.55|-8.42|OPO
Cambridge|CA|43.36|-80.31|YYZ
Santa Coloma de Gramenet|ES|41.45|2.21|BCN
Leiden|NL|52.16|4.49|AMS
Trois-Rivières|CA|46.35|-72.55|YQB,YUL
Dordrecht|NL|51.81|4.67|AMS
Reykjavík|IS|64.14|-21.90|KEF
Eastbourne|GB|50.77|0.28|LHR,LGW
Torrejón de Ardoz|ES|40.46|-3.47|MAD
Exeter|GB|50.72|-3.53|BRS
Västerås|SE|59.62|16.55|ARN
Rotherham|GB|53.43|-1.36|MAN
Setúbal|PT|38.52|-8.89|LIS
Lausanne|CH|46.52|6.63|GVA
Brugge|BE|51.21|3.22|BRU
Jaén|ES|37.77|-3.79|GRX,AGP
Moncloa-Aravaca|ES|40.44|-3.73|MAD
Cheltenham|GB|51.90|-2.08|BHX,BRS
Algeciras|ES|36.13|-5.45|XRY,AGP
Zoetermeer|NL|52.06|4.49|AMS
Örebro|SE|59.27|15.21|VST,ARN
Guelph|CA|43.55|-80.26|YYZ
Parla|ES|40.24|-3.77|MAD
East York|CA|43.69|-79.33|YYZ
Lincoln|GB|53.23|-0.54|EMA,MAN
Dunedin|NZ|-45.87|170.50|DUD
Kingston|CA|44.23|-76.48|YOW
Chesterfield|GB|53.25|-1.42|MAN,BHX
Zwolle|NL|52.51|6.09|AMS
Chelmsford|GB|51.74|0.47|LHR,LGW,STN
Delicias|ES|41.65|-0.91|ZAZ
Tauranga|NZ|-37.69|176.17|TRG,AKL
Nelspruit|ZA|-25.47|30.97|MQP
Mendip|GB|51.24|-2.63|BRS
Phalaborwa|ZA|-23.94|31.14|PHW
Moncton|CA|46.09|-64.80|YQM,YHZ
Dagenham|GB|51.55|0.17|LHR,LGW,STN
Rockingham|AU|-32.28|115.73|PER
Ourense|ES|42.34|-7.86|SCQ
Basingstoke|GB|51.26|-1.09|LHR,LGW,LTN
Maidstone|GB|51.27|0.52|LHR,LGW,STN
Alcobendas|ES|40.55|-3.64|MAD
Reus|ES|41.16|1.11|BCN
Sutton Coldfield|GB|52.57|-1.82|MAN,BHX
Bedford|GB|52.13|-0.47|LHR,STN,BHX
Coimbra|PT|40.21|-8.42|VSE,OPO
Linköping|SE|58.41|15.62|LPI,ARN
Namur|BE|50.47|4.87|BRU
Launceston|AU|-41.44|147.13|LST
Sydney|CA|46.14|-60.18|YQY
Queenstown|ZA|-31.90|26.88|ELS
Moratalaz|ES|40.41|-3.65|MAD
Oldham|GB|53.54|-2.12|MAN
Ottakring|AT|48.22|16.30|VIE
Helsingborg|SE|56.05|12.69|MMX,GOT
Kroonstad|ZA|-27.65|27.23|BFN,JNB
Enfield Town|GB|51.65|-0.08|LHR,LGW,STN
Woking|GB|51.32|-0.56|LHR,LGW,STN
Queluz|PT|38.76|-9.25|LIS
Portmore|JM|17.95|-76.88|KIN
St Helens|GB|53.45|-2.73|MAN
Ciutat Vella|ES|41.38|2.17|BCN
Bethal|ZA|-26.46|29.47|JNB
Torrevieja|ES|37.98|-0.68|ALC
Milton|CA|43.52|-79.88|YYZ
Delta|CA|49.14|-122.91|YVR
Worcester|GB|52.19|-2.22|BHX,BRS
Simmering|AT|48.18|16.43|VIE
Dartmouth|CA|44.67|-63.58|YHZ
Lower Hutt|NZ|-41.22|174.92|WLG
Gillingham|GB|51.39|0.55|LHR,LGW,STN
Mokopane|ZA|-24.19|29.01|PTG
Funchal|PT|32.67|-16.93|FNC
Bendigo|AU|-36.76|144.28|MEL
Telde|ES|27.99|-15.42|LPA
Becontree|GB|51.55|0.13|LHR,LGW,STN
Thunder Bay|CA|48.38|-89.25|YQT
St. John's|CA|47.56|-52.71|YYT
Worthing|GB|50.82|-0.38|LHR,LGW
Lahti|FI|60.98|25.66|HEL
Bridgetown|BB|13.11|-59.62|BGI
Barakaldo|ES|43.30|-2.99|BIO
Ballarat|AU|-37.57|143.85|MEL
Meidling|AT|48.17|16.33|VIE
Rochdale|GB|53.62|-2.16|MAN
Waterloo|CA|43.47|-80.52|YYZ
Mabopane|ZA|-25.50|28.10|JNB
Deventer|NL|52.26|6.16|AMS
Lugo|ES|43.01|-7.56|SCQ
San Fernando|ES|36.48|-6.20|XRY,AGP
Solihull|GB|52.41|-1.78|BHX
Girona|ES|41.98|2.82|GRO,BCN
Royal Leamington Spa|GB|52.29|-1.52|BHX,LTN
Santiago de Compostela|ES|42.88|-8.55|SCQ
Delft|NL|52.01|4.36|AMS
Frederiksberg|DK|55.68|12.53|CPH
Kutloanong|ZA|-27.83|26.75|BFN
Romford|GB|51.58|0.19|LHR,LGW,STN
Alkmaar|NL|52.63|4.75|AMS
Bath|GB|51.38|-2.36|BRS
Terrebonne|CA|45.70|-73.65|YUL
Harlow|GB|51.78|0.11|LHR,LGW,STN
Stellenbosch|ZA|-33.93|18.87|CPT
Cacém|PT|38.77|-9.30|LIS
Jönköping|SE|57.78|14.16|JKG,GOT
Norrköping|SE|58.59|16.18|LPI,ARN
Cáceres|ES|39.48|-6.37|BJZ
Stilfontein|ZA|-26.84|26.77|HLA,JNB
Heerlen|NL|50.88|5.98|MST,AMS
Leuven|BE|50.88|4.70|BRU
Nuneaton|GB|52.52|-1.47|BHX
High Peak|GB|53.37|-1.85|MAN
Venlo|NL|51.37|6.17|EIN,AMS
Darlington|GB|54.52|-1.55|NCL,MAN
Delmas|ZA|-26.15|28.68|JNB
Winterthur|CH|47.51|8.72|ZRH
Lorca|ES|37.67|-1.70|RMU
Southport|GB|53.65|-3.01|MAN
Grahamstown|ZA|-33.30|26.53|PLZ
Leeuwarden|NL|53.20|5.81|GRQ,AMS
Mons|BE|50.45|3.95|BRU
Drammen|NO|59.74|10.20|OSL
Klagenfurt am Wörthersee|AT|46.62|14.31|KLU
Chester|GB|53.19|-2.89|MAN
Coslada|ES|40.42|-3.56|MAD
Stevenage|GB|51.90|-0.20|LHR,LGW,STN
Warmbaths|ZA|-24.88|28.28|HLA,JNB
Huddinge|SE|59.24|17.98|ARN
Ajax|CA|43.85|-79.03|YYZ
Limerick|IE|52.66|-8.62|ORK,SNN
Wembley|GB|51.55|-0.30|LHR,LGW,STN
Kanata|CA|45.30|-75.92|YOW
Grays|GB|51.48|0.33|LHR,LGW,STN
Kuopio|FI|62.89|27.68|KUO
Harrogate|GB|53.99|-1.54|MAN
Talavera de la Reina|ES|39.96|-4.83|MAD
Hartlepool|GB|54.69|-1.21|NCL,MAN
Saint John|CA|45.27|-66.06|YSJ,YHZ
Pickering|CA|43.90|-79.13|YYZ
Brantford|CA|43.13|-80.27|YYZ
El Puerto de Santa María|ES|36.59|-6.23|SVQ,AGP
Lund|SE|55.71|13.19|MMX
Derry|GB|55.00|-7.31|BFS
Louis Trichardt|ZA|-23.04|29.90|PTG
Cornellà de Llobregat|ES|41.35|2.08|BCN
Al Fujairah City|AE|25.12|56.34|FJR,DXB
Las Rozas de Madrid|ES|40.49|-3.87|MAD
Orihuela|ES|38.08|-0.94|RMU
Cannock|GB|52.69|-2.03|MAN,BHX
Hemel Hempstead|GB|51.75|-0.45|LHR,LGW,STN
Khalifah A City|AE|24.43|54.60|AUH
Jyväskylä|FI|62.24|25.72|JYV
Nanaimo|CA|49.17|-123.94|YVR
Amsterdam-Zuidoost|NL|52.31|4.97|AMS
St Albans|GB|51.75|-0.33|LHR,LGW,STN
Dundee|ZA|-28.17|30.23|PZB,DUR
Piet Retief|ZA|-27.01|30.81|MZQ
Redditch|GB|52.31|-1.95|BHX
Avilés|ES|43.55|-5.92|OVD
El Ejido|ES|36.78|-2.81|LEI,AGP
South Shields|GB|55.00|-1.43|NCL,EDI
Hilversum|NL|52.22|5.18|AMS
Mandurah|AU|-32.53|115.72|PER
Umeå|SE|63.83|20.26|UME
Guadalajara|ES|40.63|-3.16|MAD
Weston-super-Mare|GB|51.35|-2.98|BRS
Montego Bay|JM|18.47|-77.92|MBJ
Roquetas de Mar|ES|36.76|-2.61|LEI,AGP
Palencia|ES|42.01|-4.52|VLL,MAD
Algorta|ES|43.35|-3.01|BIO
Halifax|GB|53.72|-1.85|MAN
Sant Boi de Llobregat|ES|41.34|2.04|BCN
Pozuelo de Alarcón|ES|40.43|-3.81|MAD
Reef Al Fujairah City|AE|25.14|56.25|DXB
Toledo|ES|39.86|-4.02|MAD
Les Corts|ES|41.39|2.13|BCN
Niagara Falls|CA|43.10|-79.07|YYZ
Beckenham|GB|51.41|-0.03|LHR,LGW,STN
Tamworth|GB|52.63|-1.70|MAN,BHX
Pontevedra|ES|42.43|-8.64|SCQ
Hengelo|NL|52.27|6.79|GRQ,AMS
Getxo|ES|43.36|-3.01|BIO
Bani Yas City|AE|24.31|54.63|AUH
Gandia|ES|38.97|-0.18|VLC
Scunthorpe|GB|53.58|-0.65|LBA,MAN
Stockton-on-Tees|GB|54.57|-1.32|NCL,MAN
Amstelveen|NL|52.30|4.86|AMS
Willowdale|CA|43.77|-79.40|YYZ
Sant Cugat del Vallès|ES|41.47|2.09|BCN
Wakefield|GB|53.68|-1.50|MAN
Deurne|BE|51.22|4.47|BRU
Ceuta|ES|35.89|-5.32|AGP
Mthatha|ZA|-31.59|28.78|UTT
Arona|ES|28.10|-16.68|TFS
Torrent|ES|39.44|-0.47|VLC
Carlisle|GB|54.90|-2.94|NCL,EDI
Roosendaal|NL|51.53|4.47|AMS
Gateshead|GB|54.96|-1.60|NCL,EDI
Aalst|BE|50.94|4.04|BRU
Mechelen|BE|51.03|4.48|BRU
Lisburn|GB|54.52|-6.04|BFS
Saint-Laurent|CA|45.50|-73.67|YUL
Chiclana de la Frontera|ES|36.42|-6.14|XRY,AGP
Sasolburg|ZA|-26.81|27.82|JNB
Chilliwack|CA|49.17|-121.95|YVR
Pori|FI|61.48|21.78|POR
Mmabatho|ZA|-25.85|25.63|MBD
Purmerend|NL|52.51|4.96|AMS
Luxembourg|LU|49.61|6.13|LUX
La Louvière|BE|50.49|4.19|BRU
Manresa|ES|41.73|1.82|BCN
Fylde|GB|53.83|-2.92|MAN
Oss|NL|51.77|5.52|AMS
Repentigny|CA|45.74|-73.45|YUL
Paisley|GB|55.83|-4.43|EDI,GLA
Bracknell|GB|51.41|-0.75|LHR,LGW,STN
Fort McMurray|CA|56.73|-111.38|YMM
Palmerston North|NZ|-40.36|175.61|PMR,WLG
San Sebastián de los Reyes|ES|40.56|-3.63|MAD
Peterborough|CA|44.30|-78.32|YPQ,YYZ
Newcastle under Lyme|GB|53.00|-2.23|MAN,BHX
Battersea|GB|51.47|-0.16|LHR,LGW,STN
Crewe|GB|53.10|-2.44|MAN,BHX
Chatham|GB|51.38|0.53|LHR,LGW,STN
Schiedam|NL|51.92|4.39|AMS
Hove|GB|50.83|-0.17|LHR,LGW
Spijkenisse|NL|51.84|4.33|AMS
Haninge|SE|59.17|18.14|ARN
Gävle|SE|60.67|17.14|BLE,ARN
Aylesbury|GB|51.82|-0.81|LHR,LGW,STN
East Kilbride|GB|55.76|-4.18|EDI,GLA
Helmond|NL|51.48|5.66|EIN,AMS
Newmarket|CA|44.05|-79.47|YYZ
Ferrol|ES|43.48|-8.23|SCQ
Mackay|AU|-21.15|149.17|MKY
Vélez-Málaga|ES|36.78|-4.10|AGP
La Haute-Saint-Charles|CA|46.89|-71.37|YQB
Standerton|ZA|-26.93|29.24|JNB
Ciudad Real|ES|38.99|-3.93|ODB,MAD
Kortrijk|BE|50.83|3.26|BRU
Vlaardingen|NL|51.91|4.34|AMS
Mijas|ES|36.60|-4.64|AGP
Red Deer|CA|52.27|-113.80|YEG
Melilla|ES|35.29|-2.94|MLN,AGP
Saint-Léonard|CA|45.59|-73.60|YUL
Canary Wharf|GB|51.51|-0.02|LHR,LGW,STN
Rugby|GB|52.37|-1.26|BHX,LTN
Rubí|ES|41.49|2.03|BCN
Fredrikstad|NO|59.22|10.93|TRF,OSL
Salford|GB|53.49|-2.29|MAN
Almelo|NL|52.36|6.66|GRQ,AMS
Esbjerg|DK|55.47|8.45|BLL
Sarnia|CA|42.98|-82.40|YQG
Purley|GB|51.34|-0.11|LHR,LGW,STN
Gouda|NL|52.02|4.71|AMS
Bothaville|ZA|-27.39|26.62|BFN
Guildford|GB|51.24|-0.57|LHR,LGW,STN
Shrewsbury|GB|52.71|-2.75|MAN,BHX
Zaandam|NL|52.44|4.83|AMS
Borås|SE|57.72|12.94|GOT
Saint-Jean-sur-Richelieu|CA|45.31|-73.26|YUL
Peckham|GB|51.47|-0.07|LHR,LGW,STN
Fuengirola|ES|36.54|-4.62|AGP
Barnsley|GB|53.55|-1.48|MAN
Upington|ZA|-28.45|21.26|UTN
Parys|ZA|-26.90|27.46|JNB
Benidorm|ES|38.54|-0.13|ALC
Lowestoft|GB|52.48|1.75|NWI,STN
Bundaberg|AU|-24.87|152.35|BDB
Vila Nova de Gaia|PT|41.12|-8.61|OPO
Gosport|GB|50.80|-1.13|LHR,LGW
Södertälje|SE|59.20|17.63|ARN
Lelystad|NL|52.51|5.47|AMS
Galway|IE|53.27|-9.05|SNN
Lethbridge|CA|49.70|-112.82|YQL,YYC
Sankt Gallen|CH|47.42|9.37|ZRH
Alphen aan den Rijn|NL|52.13|4.66|AMS
Schweizer-Reneke|ZA|-27.19|25.33|MBD
Alcalá de Guadaira|ES|37.34|-5.84|SVQ,AGP
Maple Ridge|CA|49.22|-122.60|YVR
Southall|GB|51.51|-0.37|LHR,LGW,STN
Brossard|CA|45.45|-73.47|YUL
Kungsholmen|SE|59.33|18.04|ARN
Hasselt|BE|50.93|5.34|BRU
Stafford|GB|52.81|-2.12|MAN,BHX
Ostend|BE|51.22|2.93|OST,BRU
Sint-Niklaas|BE|51.17|4.14|BRU
Royal Tunbridge Wells|GB|51.13|0.26|LHR,LGW,STN
Hoorn|NL|52.64|5.06|AMS
Ga-Rankuwa|ZA|-25.62|27.99|JNB
Ponferrada|ES|42.55|-6.60|LEN
Kamloops|CA|50.67|-120.32|YKA
Knysna|ZA|-34.04|23.05|GRJ
Rivas-Vaciamadrid|ES|40.33|-3.51|MAD
Saldanha|ZA|-33.01|17.94|CPT
Bunbury|AU|-33.33|115.64|PER
Majadahonda|ES|40.47|-3.87|MAD
Barberton|ZA|-25.79|31.05|MQP
Campiña|ES|38.22|-2.98|GRX
Ellesmere Port|GB|53.28|-2.90|MAN
Velsen-Zuid|NL|52.46|4.65|AMS
Tournai|BE|50.61|3.39|BRU
Ede|NL|52.03|5.66|AMS
Chaguanas|TT|10.52|-61.42|POS
Rossendale|GB|53.68|-2.28|MAN
Eskilstuna|SE|59.37|16.51|ARN
Maitland|AU|-32.73|151.56|NTL,SYD
Notre-Dame-de-Grâce|CA|45.48|-73.61|YUL
Solna|SE|59.36|18.00|ARN
White Rock|CA|49.02|-122.80|YVR
Vicálvaro|ES|40.40|-3.60|MAD
Folkestone|GB|51.08|1.17|LGW
Sault Ste. Marie|CA|46.52|-84.33|YAM
Brixton|GB|51.47|-0.11|LHR,LGW,STN
Zamora|ES|41.51|-5.74|SLM
Hounslow|GB|51.47|-0.36|LHR,LGW,STN
Bergen op Zoom|NL|51.49|4.29|AMS
Algueirão|PT|38.80|-9.34|LIS
Loures|PT|38.83|-9.17|LIS
Halmstad|SE|56.67|12.86|HAD,GOT
Sagunto|ES|39.68|-0.27|VLC
Rotorua|NZ|-38.14|176.25|ROT,AKL
Vilanova i la Geltrú|ES|41.22|1.73|BCN
Lichtenburg|ZA|-26.15|26.16|MBD,JNB
Sanlúcar de Barrameda|ES|36.78|-6.35|SVQ,AGP
Wrexham|GB|53.05|-2.99|MAN
Estepona|ES|36.43|-5.15|AGP
Prince George|CA|53.92|-122.75|YXS
Torremolinos|ES|36.62|-4.50|AGP
Torquay|GB|50.46|-3.53|EXT,BRS
Växjö|SE|56.88|14.81|VXO,GOT
Capelle aan den IJssel|NL|51.93|4.58|AMS
Villa de Vallecas|ES|40.37|-3.60|MAD
Maidenhead|GB|51.52|-0.72|LHR,LGW,STN
Kingswood|GB|51.45|-2.51|BRS
Taunton|GB|51.01|-3.10|BRS
La Línea de la Concepción|ES|36.17|-5.35|AGP
Waterlooville|GB|50.88|-1.03|LHR,LGW
Tallaght|IE|53.29|-6.37|DUB
Heidelberg|ZA|-26.50|28.36|JNB
Molina de Segura|ES|38.05|-1.21|RMU
Paterna|ES|39.50|-0.44|VLC
Macclesfield|GB|53.26|-2.13|MAN,BHX
Bognor Regis|GB|50.78|-0.68|LHR,LGW
Newtownabbey|GB|54.66|-5.91|BFS
Kristiansand|NO|58.15|8.00|KRS
Kettering|GB|52.40|-0.73|STN,BHX,LTN
Genk|BE|50.97|5.50|BRU
Santa Lucía|ES|27.91|-15.54|LPA
Buckley|GB|53.17|-3.08|MAN
Viladecans|ES|41.31|2.01|BCN
Zayed City|AE|23.65|53.71|AUH
Great Yarmouth|GB|52.61|1.73|NWI,STN
El Prat de Llobregat|ES|41.33|2.09|BCN
Medicine Hat|CA|50.04|-110.68|YXH
Sandnes|NO|58.85|5.74|SVG
Lugano|CH|46.01|8.96|LUG,ZRH
Runcorn|GB|53.34|-2.73|MAN
Ashford|GB|51.15|0.87|LGW,STN
Valdemoro|ES|40.19|-3.68|MAD
Umm Al Quwain City|AE|25.56|55.56|DXB
Tonypandy|GB|51.62|-3.46|BRS
Fochville|ZA|-26.49|27.49|JNB
Grao de Murviedro|ES|39.64|-0.24|VLC
Assen|NL|53.00|6.56|GRQ,AMS
Castelldefels|ES|41.28|1.97|BCN
Scarborough|GB|54.28|-0.40|LBA,MAN
Rockhampton|AU|-23.38|150.51|ROK
Al Shamkhah City|AE|24.39|54.71|AUH
Hastings|NZ|-39.64|176.85|NPE
Alcoy|ES|38.71|-0.47|ALC
Oudtshoorn|ZA|-33.60|22.20|GRJ
Karlstad|SE|59.38|13.50|KSD,GOT
Nieuwegein|NL|52.03|5.08|AMS
Widnes|GB|53.36|-2.73|MAN
Aldershot|GB|51.25|-0.76|LHR,LGW,LTN
Linares|ES|38.10|-3.64|GRX,AGP
Veenendaal|NL|52.03|5.56|AMS
Bury|GB|53.60|-2.30|MAN
Barking|GB|51.53|0.08|LHR,LGW,STN
Bromma|SE|59.34|17.94|ARN
Irun|ES|43.34|-1.79|BIO
Zeist|NL|52.09|5.23|AMS
Asker|NO|59.83|10.44|OSL
Norfolk County|CA|42.83|-80.38|YHM,YYZ
Seraing|BE|50.58|5.50|BRU
Granollers|ES|41.61|2.29|BCN
Castleford|GB|53.73|-1.36|MAN
Hereford|GB|52.06|-2.71|BHX,BRS
Adelaide Hills|AU|-34.91|138.71|ADL
Bangor|GB|54.65|-5.67|BFS
Motril|ES|36.75|-3.52|AGP
Atlantis|ZA|-33.57|18.48|CPT
Stroud|GB|51.75|-2.20|BHX,BRS
Margate|GB|51.38|1.39|SEN,STN
Melbourne City Centre|AU|-37.82|144.97|MEL
Gamonal|ES|42.36|-3.67|VIT,MAD
Santutxu|ES|43.25|-2.92|BIO
Chelsea|GB|51.49|-0.17|LHR,LGW,STN
Loughborough|GB|52.77|-1.20|BHX
Welwyn Garden City|GB|51.80|-0.21|LHR,LGW,STN
Farnborough|GB|51.29|-0.76|LHR,LGW,STN
KwaDukuza|ZA|-29.33|31.29|DUR
Den Helder|NL|52.96|4.76|AMS
Drummondville|CA|45.88|-72.48|YHU,YUL
Rhondda|GB|51.66|-3.45|BRS
Mölndal|SE|57.66|12.01|GOT
Lappeenranta|FI|61.06|28.19|LPP,HEL
Craigavon|GB|54.45|-6.39|BFS
Nelson|NZ|-41.27|173.28|NSN,WLG
Arrecife|ES|28.96|-13.55|ACE
Mossel Bay|ZA|-34.18|22.15|GRJ
Villach|AT|46.61|13.86|KLU
Benalmádena|ES|36.60|-4.57|AGP
Wallasey|GB|53.42|-3.06|MAN
Cerdanyola del Vallès|ES|41.49|2.14|BCN
Littlehampton|GB|50.81|-0.54|LHR,LGW
Horsens|DK|55.86|9.85|BLL,CPH
New Westminster|CA|49.21|-122.91|YVR
Vasastan|SE|59.35|18.05|ARN
Fort Beaufort|ZA|-32.77|26.63|ELS
Bridgend|GB|51.51|-3.58|BRS
la Nova Esquerra de l'Eixample|ES|41.38|2.15|BCN
Täby|SE|59.44|18.07|ARN
Felgueiras|PT|41.37|-8.19|OPO
Port Coquitlam|CA|49.27|-122.77|YVR
Kraaifontein|ZA|-33.85|18.72|CPT
Hardenberg|NL|52.58|6.62|GRQ,AMS
Bootle|GB|53.47|-3.02|MAN
St. Albert|CA|53.63|-113.64|YEG
Weymouth|GB|50.61|-2.46|BRS
Sundsvall|SE|62.39|17.31|SDL
Hernals|AT|48.23|16.27|VIE
Fareham|GB|50.85|-1.18|LHR,LGW
Morley|GB|53.74|-1.60|MAN
Cheshunt|GB|51.70|-0.03|LHR,LGW,STN
Luzern|CH|47.05|8.31|ZRH
Kidderminster|GB|52.39|-2.25|BHX
Vaasa|FI|63.10|21.62|VAA
Emmen|NL|52.78|6.91|GRQ,AMS
Ávila|ES|40.66|-4.70|SLM,MAD
Barri de Sant Andreu|ES|41.44|2.19|BCN
Corby|GB|52.50|-0.69|STN,BHX,LTN
Napier|NZ|-39.49|176.91|NPE
Dartford|GB|51.45|0.21|LHR,LGW,STN
Castlereagh|GB|54.57|-5.88|BFS
Segovia|ES|40.95|-4.12|MAD
Dewsbury|GB|53.69|-1.63|MAN
Livingston|GB|55.90|-3.52|EDI,GLA
Mérida|ES|38.92|-6.34|BJZ
Mon Repos|TT|10.28|-61.45|POS
Stourbridge|GB|52.46|-2.14|BHX
Roeselare|BE|50.95|3.12|BRU
Cuenca|ES|40.07|-2.13|MAD
Randers|DK|56.46|10.04|AAR,CPH
Sale|GB|53.43|-2.32|MAN
Évora|PT|38.57|-7.90|LIS
Wellington|ZA|-33.64|19.01|CPT
Aurora|CA|44.00|-79.47|YYZ
San Fernando|TT|10.28|-61.47|POS
Kolding|DK|55.49|9.47|BLL,CPH
Torrelavega|ES|43.35|-4.05|BIO
Mangere|NZ|-36.97|174.80|AKL
Halesowen|GB|52.45|-2.05|BHX
Canterbury|GB|51.28|1.08|LGW,STN
South Croydon|GB|51.36|-0.09|LHR,LGW,STN
Heilbron|ZA|-27.28|27.97|JNB
Elda|ES|38.48|-0.79|ALC
Al Ain City|AE|24.19|55.76|AAN,AUH
Sherwood Park|CA|53.52|-113.32|YEG
Collado-Villalba|ES|40.64|-4.00|MAD
Viljoenskroon|ZA|-27.21|26.95|HLA,JNB
Saint-Jérôme|CA|45.78|-74.00|YUL
Jonquière|CA|48.42|-71.25|YBG
Huyton|GB|53.41|-2.84|MAN
Rio de Mouro|PT|38.77|-9.33|LIS
Barry|GB|51.40|-3.28|BRS
Odivelas|PT|38.79|-9.18|LIS
Kotka|FI|60.47|26.95|LPP,HEL
Hietzing|AT|48.19|16.30|VIE
Gravesend|GB|51.44|0.37|LHR,LGW,STN
Zürich (Kreis 11)|CH|47.42|8.52|ZRH
Eastleigh|GB|50.97|-1.35|LHR,LGW
Aveiro|PT|40.64|-8.65|OPO
Aranjuez|ES|40.03|-3.60|MAD
Granby|CA|45.40|-72.73|YUL
Acton|GB|51.51|-0.28|LHR,LGW,STN
Washington|GB|54.90|-1.52|NCL,EDI
Braintree|GB|51.88|0.55|LHR,LGW,STN
Joensuu|FI|62.60|29.76|JOE
Hamilton|GB|55.77|-4.03|EDI,GLA
San Vicent del Raspeig|ES|38.40|-0.53|ALC
Oosterhout|NL|51.65|4.86|AMS
Verviers|BE|50.59|5.86|LGG,BRU
Port Shepstone|ZA|-30.74|30.45|MGH,DUR
Brentwood|GB|51.62|0.31|LHR,LGW,STN
Amora|PT|38.63|-9.12|LIS
Corroios|PT|38.64|-9.15|LIS
Mollet del Vallès|ES|41.54|2.21|BCN
Tromsø|NO|69.65|18.96|TOS
Esher|GB|51.37|-0.37|LHR,LGW,STN
Fredericton|CA|45.95|-66.67|YFC
Hervey Bay|AU|-25.29|152.77|HVB
San Bartolomé de Tirajana|ES|27.92|-15.57|LPA
Sarpsborg|NO|59.28|11.11|TRF,OSL
Crosby|GB|53.48|-3.03|MAN
Reigate|GB|51.24|-0.21|LHR,LGW,STN
Mouscron|BE|50.74|3.21|BRU
Huesca|ES|42.14|-0.41|ZAZ
Dunstable|GB|51.89|-0.52|LHR,LGW,STN
Puertollano|ES|38.69|-4.11|ODB,MAD
Calvià|ES|39.57|2.51|PMI
Morecambe|GB|54.07|-2.86|MAN
Sagrada Família|ES|41.40|2.17|BCN
Cumbernauld|GB|55.95|-3.99|EDI,GLA
Redhill|GB|51.24|-0.17|LHR,LGW,STN
Arganda|ES|40.30|-3.44|MAD
Horsham|GB|51.06|-0.33|LHR,LGW,LTN
Barreiro|PT|38.66|-9.07|LIS
Vila-real|ES|39.94|-0.10|VLC
Vejle|DK|55.71|9.54|BLL,CPH
Staines|GB|51.43|-0.51|LHR,LGW,STN
la Vila de Gràcia|ES|41.40|2.16|BCN
Porirua|NZ|-41.13|174.85|WLG
Whangarei|NZ|-35.73|174.32|WRE,AKL
Batley|GB|53.70|-1.63|MAN
Utrera|ES|37.19|-5.78|SVQ,AGP
Skien|NO|59.21|9.61|TRF,OSL
Wellingborough|GB|52.30|-0.69|LHR,STN,BHX
Clacton-on-Sea|GB|51.79|1.16|STN
North Bay|CA|46.32|-79.47|YYB
Dunfermline|GB|56.07|-3.46|EDI,GLA
Welland|CA|42.98|-79.25|YYZ
Saint-Hyacinthe|CA|45.63|-72.96|YUL
Bletchley|GB|51.99|-0.73|LHR,STN,BHX
Keighley|GB|53.87|-1.91|MAN
Reservoir|AU|-37.72|145.00|MEL
Craigieburn|AU|-37.60|144.95|MEL
Hayes|GB|51.52|-0.42|LHR,LGW,STN
Monsanto|PT|39.46|-8.71|LIS
Rio Tinto|PT|41.18|-8.56|OPO
Doetinchem|NL|51.97|6.29|EIN,AMS
Paignton|GB|50.44|-3.57|EXT,BRS
Östersund|SE|63.18|14.64|OSD
Kerkrade|NL|50.87|6.06|MST,AMS
Llanelli|GB|51.68|-4.16|CWL,BRS
Vryburg|ZA|-26.96|24.73|MBD
Kirkcaldy|GB|56.12|-3.16|EDI,GLA
Belleville|CA|44.17|-77.38|YPQ,YOW
Point Cook|AU|-37.91|144.75|MEL
Hvidovre|DK|55.66|12.47|CPH
Wolmaransstad|ZA|-27.20|25.98|MBD
Edenvale|ZA|-26.14|28.15|JNB
Dornbirn|AT|47.41|9.74|INN
eSikhaleni|ZA|-28.87|31.90|RCB,DUR
New Plymouth|NZ|-39.07|174.08|NPL
Bromsgrove|GB|52.34|-2.06|BHX
Port of Spain|TT|10.67|-61.52|POS
Kampen|NL|52.55|5.91|AMS
Sittingbourne|GB|51.34|0.73|LHR,LGW,STN
Dollard-Des Ormeaux|CA|45.49|-73.82|YUL
South Benfleet|GB|51.55|0.56|LHR,LGW,STN
Cornwall|CA|45.02|-74.73|YUL,YOW
Ibiza|ES|38.91|1.43|IBZ,PMI
Weert|NL|51.25|5.71|EIN,AMS
Banbury|GB|52.06|-1.34|LHR,BHX,LTN
Biel/Bienne|CH|47.14|7.25|BRN,ZRH
Trollhättan|SE|58.28|12.29|GOT
Woerden|NL|52.09|4.88|AMS
el Raval|ES|41.38|2.17|BCN
Sittard|NL|51.00|5.87|MST,AMS
West Bridgford|GB|52.93|-1.13|MAN,BHX
Mitcham|GB|51.40|-0.17|LHR,LGW,STN
Morden|GB|51.40|-0.20|LHR,LGW,STN
Cwmbran|GB|51.65|-3.02|BRS
Portugalete|ES|43.32|-3.02|BIO
Vernon|CA|50.03|-126.36|YBL
North Vancouver|CA|49.32|-123.07|YVR
Waterford|IE|52.26|-7.11|ORK
Long Eaton|GB|52.90|-1.27|MAN,BHX
Durham|GB|54.78|-1.58|NCL,MAN
Greve|DK|55.58|12.30|CPH
Tamworth|AU|-31.09|150.93|TMW
Heerhugowaard|NL|52.67|4.85|AMS
Northwich|GB|53.26|-2.52|MAN
Rijswijk|NL|52.04|4.33|AMS
Invercargill|NZ|-46.40|168.35|IVC
Hämeenlinna|FI|61.00|24.46|HEL
Porvoo|FI|60.39|25.67|HEL
Ayr|GB|55.46|-4.63|EDI,GLA
Perth|GB|56.40|-3.43|EDI,GLA
Lancaster|GB|54.05|-2.80|MAN
Mandeville|JM|18.04|-77.51|MBJ
Berwick|AU|-38.03|145.35|MEL
Sant Gervasi - Galvany|ES|41.40|2.14|BCN
Tipton|GB|52.53|-2.07|MAN,BHX
Santurtzi|ES|43.33|-3.03|BIO
Blacktown|AU|-33.77|150.92|SYD
Inverness|GB|57.48|-4.22|INV,EDI
Esplugues de Llobregat|ES|41.38|2.09|BCN
São Domingos de Rana|PT|38.70|-9.34|LIS
Figueira da Foz|PT|40.15|-8.86|VSE,OPO
Mikkeli|FI|61.69|27.27|LPP,HEL
Lucaya|BS|26.53|-78.67|FPO
Blainville|CA|45.67|-73.88|YUL
Middelburg|NL|51.50|3.61|RTM,AMS
Barri de les Corts|ES|41.39|2.13|BCN
Emmeloord|NL|52.71|5.75|AMS
Kilmarnock|GB|55.61|-4.50|EDI,GLA
Banstead|GB|51.32|-0.21|LHR,LGW,STN
Neath|GB|51.66|-3.80|BRS
King's Lynn|GB|52.75|0.40|NWI,STN
Winchester|GB|51.07|-1.32|LHR,LGW
Zürich (Kreis 3)|CH|47.36|8.50|ZRH
Balfour|ZA|-26.66|28.59|JNB
Gavà|ES|41.31|2.00|BCN
Pakenham|AU|-38.07|145.47|MEL
Barrow in Furness|GB|54.11|-3.23|LPL,MAN
Yeovil|GB|50.94|-2.63|BRS
Zwijndrecht|NL|51.82|4.63|AMS
Port Macquarie|AU|-31.43|152.91|PQQ
Waalwijk|NL|51.68|5.07|AMS
Middleton|GB|53.55|-2.20|MAN
Havant|GB|50.86|-0.99|LHR,LGW
Sama|ES|43.30|-5.68|OVD
Carshalton|GB|51.37|-0.17|LHR,LGW,STN
Huizen|NL|52.30|5.24|AMS
Vlissingen|NL|51.44|3.57|RTM,AMS
Hinckley|GB|52.54|-1.38|BHX
Ridderkerk|NL|51.87|4.60|AMS
Beveren|BE|51.21|4.26|BRU
Antequera|ES|37.02|-4.56|AGP
Leiria|PT|39.74|-8.81|LIS
Soest|NL|52.17|5.29|AMS
Tung Chung|HK|22.29|113.94|HKG
Roermond|NL|51.19|5.99|MST,AMS
Mondlo|ZA|-27.98|30.72|MZQ,DUR
Zürich (Kreis 9)|CH|47.38|8.48|ZRH
Wiener Neustadt|AT|47.80|16.23|VIE
Herning|DK|56.14|8.98|BLL
May Pen|JM|17.96|-77.25|KIN
Salisbury|GB|51.07|-1.80|BRS
Beaufort West|ZA|-32.36|22.58|GRJ
Pontefract|GB|53.69|-1.31|MAN
Alzira|ES|39.15|-0.43|VLC
Ponte de Lima|PT|41.77|-8.58|OPO
West End|CA|49.28|-123.13|YVR
Drachten|NL|53.11|6.10|GRQ,AMS
Denia|ES|38.84|0.11|ALC
Aliwal North|ZA|-30.69|26.71|BFN
Roskilde|DK|55.64|12.08|CPH
Ålesund|NO|62.47|6.15|AES
Mieres|ES|43.25|-5.77|OVD
Thohoyandou|ZA|-22.95|30.48|PHW
Dreta de l'Eixample|ES|41.40|2.17|BCN
Coatbridge|GB|55.86|-4.02|EDI,GLA
Sutton in Ashfield|GB|53.13|-1.26|MAN,BHX
Grantham|GB|52.91|-0.64|BHX
Llefià|ES|41.44|2.22|BCN
Merthyr Tydfil|GB|51.75|-3.38|BRS
Great Sankey|GB|53.39|-2.64|MAN
Mislata|ES|39.48|-0.42|VLC
Colmenar Viejo|ES|40.66|-3.77|MAD
Greenock|GB|55.95|-4.76|EDI,GLA
Ashton-under-Lyne|GB|53.49|-2.10|MAN
Leigh|GB|53.50|-2.52|MAN
Luleå|SE|65.58|22.15|LLA
Chatham|CA|42.41|-82.18|YQG
Leatherhead|GB|51.30|-0.33|LHR,LGW,STN
Letchworth Garden City|GB|51.98|-0.23|LHR,LGW,STN
Hyvinge|FI|60.63|24.87|HEL
Pinto|ES|40.24|-3.70|MAD
Barajas de Madrid|ES|40.47|-3.58|MAD
Boadilla del Monte|ES|40.41|-3.88|MAD
Newark on Trent|GB|53.07|-0.82|BHX
Figueres|ES|42.27|2.96|GRO,BCN
Worksop|GB|53.30|-1.12|MAN
Adeje|ES|28.12|-16.73|TFS
Heerenveen|NL|52.96|5.92|GRQ,AMS
Dendermonde|BE|51.03|4.10|BRU
Timmins|CA|48.47|-81.33|YTS
Sant Feliu de Llobregat|ES|41.38|2.05|BCN
Bury St Edmunds|GB|52.25|0.71|STN,LTN
Châteauguay|CA|45.38|-73.75|YUL
Kirkby|GB|53.48|-2.89|MAN
Wallsend|GB|54.99|-1.53|NCL,EDI
Quinte West|CA|44.18|-77.57|YPQ,YYZ
West Vancouver|CA|49.37|-123.17|YVR
Redruth|GB|50.23|-5.22|NQY
Basauri|ES|43.24|-2.89|BIO
Sandefjord|NO|59.13|10.22|TRF,OSL
Wesselsbron|ZA|-27.85|26.37|BFN
Welling|GB|51.46|0.11|LHR,LGW,STN
Lidingö|SE|59.37|18.13|ARN
Charlottetown|CA|46.23|-63.13|YYG,YHZ
Christchurch|GB|50.74|-1.78|BOH,BRS
Andover|GB|51.21|-1.49|LHR,LGW,BRS
Lucena|ES|37.41|-4.49|AGP
Rimouski|CA|48.45|-68.52|YYY
l'Antiga Esquerra de l'Eixample|ES|41.39|2.16|BCN
Thun|CH|46.75|7.62|BRN,ZRH
Saint-Eustache|CA|45.56|-73.91|YUL
Borlänge|SE|60.49|15.44|BLE,ARN
Stretford|GB|53.45|-2.32|MAN
Tres Cantos|ES|40.60|-3.71|MAD
Dover|GB|51.13|1.31|SEN,LGW
Hatfield|GB|51.76|-0.22|LHR,LGW,STN
Silkeborg|DK|56.17|9.55|BLL,CPH
Sorel-Tracy|CA|46.04|-73.11|YUL
Ceres|ZA|-33.37|19.31|CPT
Altrincham|GB|53.39|-2.35|MAN
Medemblik|NL|52.77|5.11|AMS
Grande Prairie|CA|55.17|-118.80|YQU
Faro|PT|37.02|-7.93|FAO
Coity|GB|51.52|-3.56|BRS
Newburn|GB|54.99|-1.74|NCL,EDI
Boston|GB|52.98|-0.03|EMA,STN
Holloway|GB|51.55|-0.12|LHR,LGW,STN
Lytham St Annes|GB|53.74|-3.00|MAN
Sants|ES|41.37|2.14|BCN
Bridgwater|GB|51.13|-3.00|BRS
Urmston|GB|53.45|-2.35|MAN
La Orotava|ES|28.39|-16.52|TFN
Plasencia|ES|40.03|-6.09|SLM
Wokingham|GB|51.41|-0.84|LHR,LGW,STN
Sesimbra|PT|38.44|-9.10|LIS
Ermelo|ZA|-26.53|29.98|MQP,JNB
Alcantarilla|ES|37.97|-1.22|RMU
San Fernando de Henares|ES|40.42|-3.53|MAD
Swadlincote|GB|52.77|-1.56|MAN,BHX
Trowbridge|GB|51.32|-2.21|BRS
Beringen|BE|51.05|5.23|BRU
Poble Sec|ES|41.37|2.16|BCN
Prescot|GB|53.43|-2.80|MAN
Tumba|SE|59.20|17.83|ARN
Tiel|NL|51.89|5.43|AMS
Mairena del Aljarafe|ES|37.34|-6.06|SVQ,AGP
Khawr Fakkān|AE|25.33|56.34|FJR,DXB
Næstved|DK|55.23|11.76|CPH
Guimarães|PT|41.44|-8.30|OPO
Manacor|ES|39.57|3.21|PMI
Harderwijk|NL|52.34|5.62|AMS
Bexhill-on-Sea|GB|50.85|0.47|LHR,LGW
Woodstock|CA|43.13|-80.75|YHM,YYZ
Écija|ES|37.54|-5.08|SVQ,AGP
Haugesund|NO|59.41|5.27|SVG
Wanganui|NZ|-39.93|175.05|WAG,WLG
Glen Waverley|AU|-37.88|145.16|MEL
Puerto Real|ES|36.53|-6.19|XRY,AGP
Werribee|AU|-37.90|144.67|MEL
Blanes|ES|41.67|2.79|BCN
Charlottenlund|DK|55.75|12.57|CPH
Ballerup|DK|55.73|12.36|CPH
Bloxwich|GB|52.62|-2.00|MAN,BHX
Swords|IE|53.46|-6.22|DUB
Drogheda|IE|53.72|-6.35|DUB
Dundalk|IE|54.00|-6.42|DUB
Bray|IE|53.20|-6.10|DUB
Dún Laoghaire|IE|53.29|-6.14|DUB
Navan|IE|53.65|-6.68|DUB
Ennis|IE|52.84|-8.99|SNN
Balbriggan|IE|53.61|-6.18|DUB
Tralee|IE|52.27|-9.70|ORK,SNN
Sandyford|IE|53.27|-6.23|DUB
Kilkenny|IE|52.65|-7.25|DUB
Athlone|IE|53.42|-7.94|NOC,SNN
Naas|IE|53.22|-6.67|DUB
Sligo|IE|54.27|-8.47|NOC,DUB
Carlow|IE|52.84|-6.93|DUB
Wexford|IE|52.33|-6.46|DUB
Finglas|IE|53.39|-6.30|DUB
Celbridge|IE|53.34|-6.54|DUB
Droichead Nua|IE|53.18|-6.80|DUB
Clonmel|IE|52.35|-7.70|ORK,SNN
Mullingar|IE|53.52|-7.34|DUB
Letterkenny|IE|54.95|-7.73|CFN,DUB
Blanchardstown|IE|53.39|-6.38|DUB
Malahide|IE|53.45|-6.15|DUB
Leixlip|IE|53.37|-6.50|DUB
Donaghmede|IE|53.40|-6.16|DUB
Lucan|IE|53.36|-6.45|DUB`;
/** "code|country|lat|lng|1 if it's a smaller one|city" */
export const HOME_AIRPORTS = `POM|PG|-9.44|147.22|0|Port Moresby
KEF|IS|63.99|-22.61|0|Reykjavík
PRN|XK|42.57|21.04|0|Prishtina
VDC|BR|-14.91|-40.91|1|Vitória da Conquista
HSC|CN|24.98|113.42|1|Shaoguan
HET|CN|40.48|111.57|0|Hohhot
BFY|CN|33.17|117.06|1|Bengbu
YAM|CA|46.48|-84.51|1|Sault Ste Marie
YBG|CA|48.33|-70.99|1|Saguenay
YBL|CA|49.95|-125.27|1|Campbell River
YEG|CA|53.31|-113.58|0|Edmonton
YFC|CA|45.87|-66.53|1|Fredericton
YHM|CA|43.17|-79.93|0|Hamilton
YHU|CA|45.52|-73.42|1|Montréal
YHZ|CA|44.88|-63.51|0|Halifax
YKA|CA|50.70|-120.45|1|Kamloops
YLW|CA|49.96|-119.38|0|Kelowna
YMM|CA|56.65|-111.22|1|Fort McMurray
YOW|CA|45.32|-75.67|0|Ottawa
YPQ|CA|44.23|-78.36|1|Peterborough
YQB|CA|46.79|-71.39|0|Quebec
YQG|CA|42.28|-82.96|0|Windsor
YQL|CA|49.63|-112.80|1|Lethbridge
YQM|CA|46.11|-64.68|1|Moncton
YQR|CA|50.43|-104.66|1|Regina
YQT|CA|48.37|-89.32|1|Thunder Bay
YQU|CA|55.18|-118.89|1|Grande Prairie
YQY|CA|46.16|-60.05|1|Sydney
YSB|CA|46.63|-80.80|1|Sudbury
YSJ|CA|45.32|-65.89|1|Saint John
YTS|CA|48.57|-81.38|1|Timmins
YUL|CA|45.47|-73.74|0|Montréal
YVR|CA|49.19|-123.18|0|Vancouver
YWG|CA|49.91|-97.24|0|Winnipeg
YXE|CA|52.17|-106.70|0|Saskatoon
YXH|CA|50.02|-110.72|1|Medicine Hat
YXS|CA|53.88|-122.67|1|Prince George
YXU|CA|43.03|-81.15|1|London
YYB|CA|46.36|-79.42|1|North Bay
YYC|CA|51.12|-114.01|0|Calgary
YYG|CA|46.29|-63.13|1|Charlottetown
YYT|CA|47.62|-52.75|0|St. John's
YYY|CA|48.61|-68.21|1|Mont-Joli
YYZ|CA|43.68|-79.63|0|Toronto
BJA|DZ|36.71|5.07|0|Béjaïa
ALG|DZ|36.69|3.21|0|Algiers
CZL|DZ|36.28|6.62|0|Constantine
TEE|DZ|35.43|8.12|1|Tébessi
BLJ|DZ|35.75|6.31|0|Batna
ORN|DZ|35.62|-0.62|0|Es-Sénia
BSK|DZ|34.79|5.74|0|Biskra
COO|BJ|6.36|2.38|0|Cotonou
OUA|BF|12.35|-1.51|0|Ouagadougou
BOY|BF|11.16|-4.33|0|Bobo Dioulasso
ACC|GH|5.61|-0.17|0|Accra
TML|GH|9.55|-0.87|0|Tamale
KMS|GH|6.71|-1.59|0|Kumasi
ABJ|CI|5.26|-3.93|0|Abidjan
BYK|CI|7.74|-5.07|1|Bouaké
DKA|NG|13.01|7.66|1|Katsina
ABV|NG|9.01|7.26|0|Abuja
QUO|NG|4.87|8.09|1|Uyo
AKR|NG|7.25|5.30|1|Akure
ABB|NG|6.20|6.67|0|Asaba
BCU|NG|10.48|9.74|0|Bauchi
BNI|NG|6.32|5.60|1|Benin
CBQ|NG|4.98|8.35|1|Calabar
ENU|NG|6.47|7.56|0|Enegu
GMO|NG|10.30|10.90|1|Gombe
IBA|NG|7.36|3.98|1|Ibadan
ILR|NG|8.44|4.49|0|Ilorin
JOS|NG|9.64|8.87|1|Jos
KAD|NG|10.70|7.32|0|Kaduna
KAN|NG|12.05|8.52|0|Kano
MIU|NG|11.85|13.08|0|Maiduguri
MDI|NG|7.70|8.61|1|Makurdi
LOS|NG|6.58|3.32|0|Lagos
PHC|NG|5.02|6.95|0|Port Harcourt
SKO|NG|12.92|5.21|0|Sokoto
QRW|NG|5.60|5.82|1|Okpe
NIM|NE|13.48|2.18|0|Niamey
TUN|TN|36.85|10.23|0|Tunis
DJE|TN|33.88|10.78|0|Mellita
LFW|TG|6.17|1.25|0|Lomé
BRU|BE|50.90|4.48|0|Zaventem
LGG|BE|50.64|5.44|1|Grâce-Hollogne
OST|BE|51.20|2.87|0|Oostende
BER|DE|52.36|13.50|0|Berlin
DRS|DE|51.13|13.77|0|Dresden
FRA|DE|50.03|8.56|0|Frankfurt am Main
HAM|DE|53.63|9.99|0|Hamburg
DUS|DE|51.29|6.77|0|Düsseldorf
MUC|DE|48.35|11.79|0|Munich
NUE|DE|49.50|11.08|0|Nuremberg
LEJ|DE|51.42|12.23|0|Schkeuditz
STR|DE|48.69|9.22|0|Stuttgart
HAJ|DE|52.46|9.69|0|Hannover
BRE|DE|53.05|8.79|0|Bremen
PAD|DE|51.61|8.62|0|Büren
FKB|DE|48.78|8.08|0|Rheinmünster
TLL|EE|59.41|24.83|0|Tallinn
HEL|FI|60.32|24.96|0|Helsinki
JOE|FI|62.66|29.62|1|Joensuu
JYV|FI|62.40|25.68|1|Jyväskylän Maalaiskunta
KUO|FI|63.01|27.80|0|Kuopio
LPP|FI|61.04|28.14|0|Lappeenranta
OUL|FI|64.93|25.35|0|Oulu
POR|FI|61.46|21.80|1|Pori
TMP|FI|61.41|23.60|0|Tampere
TKU|FI|60.51|22.26|0|Turku
VAA|FI|63.05|21.76|0|Vaasa
BFS|GB|54.66|-6.22|0|Belfast
BHX|GB|52.45|-1.75|0|Birmingham
MAN|GB|53.35|-2.28|0|Manchester
CWL|GB|51.40|-3.34|0|Cardiff
BRS|GB|51.38|-2.72|0|Bristol
LPL|GB|53.33|-2.85|0|Liverpool
LTN|GB|51.87|-0.37|0|Luton
BOH|GB|50.78|-1.84|1|Bournemouth
NQY|GB|50.44|-5.00|1|Newquay
LGW|GB|51.15|-0.19|0|London
LHR|GB|51.47|-0.46|0|London
SEN|GB|51.57|0.69|1|Southend-on-Sea
HUY|GB|53.58|-0.35|1|Grimsby
LBA|GB|53.87|-1.66|0|Leeds
NCL|GB|55.04|-1.69|0|Newcastle upon Tyne
EMA|GB|52.83|-1.33|0|Nottingham
ABZ|GB|57.20|-2.20|0|Aberdeen
INV|GB|57.54|-4.05|1|Inverness
GLA|GB|55.87|-4.43|0|Glasgow
EDI|GB|55.95|-3.37|0|Ingliston
NWI|GB|52.68|1.28|1|Norwich
STN|GB|51.88|0.23|0|London
EXT|GB|50.73|-3.41|1|Exeter
AMS|NL|52.31|4.76|0|Amsterdam
MST|NL|50.91|5.77|0|Maastricht
EIN|NL|51.45|5.37|0|Eindhoven
GRQ|NL|53.12|6.58|0|Groningen
RTM|NL|51.96|4.44|0|Rotterdam
ORK|IE|51.84|-8.49|0|Cork
CFN|IE|55.04|-8.34|1|Donegal
DUB|IE|53.43|-6.26|0|Dublin
NOC|IE|53.91|-8.82|0|Charlestown
SNN|IE|52.70|-8.92|0|Shannon
AAR|DK|56.30|10.62|0|Aarhus
BLL|DK|55.74|9.16|0|Billund
CPH|DK|55.62|12.66|0|Copenhagen
ODE|DK|55.48|10.33|0|Odense
AAL|DK|57.09|9.85|0|Aalborg
LUX|LU|49.63|6.21|0|Luxembourg
AES|NO|62.56|6.11|0|Ålesund
BGO|NO|60.29|5.22|0|Bergen
KRS|NO|58.20|8.09|0|Kristiansand
OSL|NO|60.19|11.10|0|Oslo
TOS|NO|69.68|18.92|0|Tromsø
TRF|NO|59.19|10.26|0|Sandefjord
TRD|NO|63.46|10.92|0|Trondheim
SVG|NO|58.88|5.64|0|Stavanger
BZG|PL|53.10|17.98|1|Bydgoszcz
GDN|PL|54.38|18.47|0|Gdańsk
KRK|PL|50.08|19.78|0|Balice
KTW|PL|50.48|19.08|0|Katowice
LUZ|PL|51.24|22.71|0|Lublin
LCJ|PL|51.72|19.40|0|Łódź
POZ|PL|52.42|16.82|0|Poznań
SZZ|PL|53.58|14.90|0|Szczecin
SZY|PL|53.48|20.94|1|Szymany
WAW|PL|52.17|20.97|0|Warsaw
WRO|PL|51.10|16.88|0|Wrocław
GOT|SE|57.66|12.28|0|Göteborg
JKG|SE|57.76|14.07|1|Jönköping
MMX|SE|55.54|13.38|0|Malmö
HAD|SE|56.69|12.82|1|Halmstad
VXO|SE|56.93|14.73|1|Växjö
SDL|SE|62.53|17.44|1|Sundsvall
UME|SE|63.79|20.28|0|Umeå
OSD|SE|63.19|14.50|1|Östersund
KSD|SE|59.44|13.34|1|Karlstad
VST|SE|59.59|16.63|0|Stockholm
LLA|SE|65.54|22.12|0|Luleå
ARN|SE|59.65|17.93|0|Stockholm
BLE|SE|60.42|15.52|1|Borlange
LPI|SE|58.40|15.68|0|Linköping
RIX|LV|56.92|23.97|0|Riga
KUN|LT|54.96|24.09|0|Kaunas
VNO|LT|54.63|25.29|0|Vilnius
BFN|ZA|-29.09|26.30|0|Bloemfontein
CPT|ZA|-33.97|18.60|0|Cape Town
ELS|ZA|-33.04|27.83|0|East London
GRJ|ZA|-34.01|22.38|0|George
KIM|ZA|-28.81|24.76|0|Kimberley
MQP|ZA|-25.38|31.11|0|Mbombela
HLA|ZA|-25.94|27.93|0|Johannesburg
DUR|ZA|-29.61|31.12|0|Durban
MGH|ZA|-30.86|30.34|1|Margate
MBD|ZA|-25.80|25.55|1|Mafeking
MZQ|ZA|-27.63|32.04|1|Mkuze
JNB|ZA|-26.14|28.25|0|Johannesburg
PLZ|ZA|-33.99|25.62|0|Gqeberha
PHW|ZA|-23.94|31.16|1|Phalaborwa
PZB|ZA|-29.65|30.40|1|Pietermaritzburg
PTG|ZA|-23.85|29.46|0|Polokwane
RCB|ZA|-28.74|32.09|1|Richards Bay
UTN|ZA|-28.40|21.26|1|Upington
UTT|ZA|-31.55|28.67|1|Mthatha
BZV|CG|-4.25|15.25|0|Brazzaville
PNR|CG|-4.82|11.89|0|Pointe Noire
BGF|CF|4.40|18.52|0|Bangui
DLA|CM|4.01|9.72|0|Douala
MVR|CM|10.45|14.26|1|Maroua
GOU|CM|9.33|13.37|0|Garoua
NSI|CM|3.72|11.55|0|Yaoundé
LUN|ZM|-15.33|28.45|0|Lusaka
NLA|ZM|-12.97|28.52|0|Ndola
TNR|MG|-18.80|47.48|0|Antananarivo
NBJ|AO|-9.05|13.50|0|Luanda
MEG|AO|-9.53|16.31|1|Malanje
LBV|GA|0.46|9.41|0|Libreville
BEW|MZ|-19.80|34.91|0|Beira
VPY|MZ|-19.15|33.43|1|Chimoio
MPM|MZ|-25.92|32.57|0|Maputo
APL|MZ|-15.11|39.28|0|Nampula
NDJ|TD|12.13|15.03|0|N'Djamena
BUQ|ZW|-20.02|28.62|0|Bulawayo
HRE|ZW|-17.93|31.09|0|Harare
BLZ|MW|-15.68|34.97|0|Blantyre
LLW|MW|-13.79|33.78|0|Lumbadzi
WDH|NA|-22.48|17.47|0|Windhoek
FIH|CD|-4.39|15.44|0|Kinshasa
FKI|CD|0.48|25.34|0|Kisangani
FBM|CD|-11.59|27.53|0|Lubumbashi
KWZ|CD|-10.77|25.51|1|Kolwezi
KGA|CD|-5.90|22.47|1|Kananga
MJM|CD|-6.12|23.57|1|Mbuji Mayi
BKO|ML|12.53|-7.95|0|Bamako
BJL|GM|13.34|-16.65|0|Banjul
LPA|ES|27.93|-15.39|0|Gran Canaria Island
ACE|ES|28.95|-13.61|0|San Bartolomé
TFS|ES|28.04|-16.57|0|Tenerife
TFN|ES|28.48|-16.34|0|Tenerife
MLN|ES|35.28|-2.96|1|Melilla
FNA|SL|8.62|-13.20|0|Freetown
OXB|GW|11.89|-15.65|0|Bissau
ROB|LR|6.23|-10.36|0|Monrovia
AGA|MA|30.32|-9.41|0|Agadir
FEZ|MA|33.93|-4.98|0|Saïss
OUD|MA|34.79|-1.93|0|Ahl Angad
RBA|MA|34.05|-6.75|0|Rabat
ESU|MA|31.40|-9.68|1|Essaouira
CMN|MA|33.37|-7.59|0|Casablanca
NDR|MA|34.99|-3.03|0|Al Aaroui
RAK|MA|31.60|-8.04|0|Marrakesh
TTU|MA|35.59|-5.32|0|Tétouan
TNG|MA|35.73|-5.92|0|Tangier
DSS|SN|14.67|-17.07|0|Dakar
NKC|MR|18.31|-15.97|0|Nouakchott
CKY|GN|9.58|-13.61|0|Conakry
ADD|ET|8.98|38.80|0|Addis Ababa
DIR|ET|9.62|41.86|0|Dire Dawa
BJM|BI|-3.32|29.32|0|Bujumbura
HGA|SO|9.51|44.08|0|Hargeisa
MGQ|SO|2.01|45.30|0|Mogadishu
JIB|DJ|11.55|43.16|0|Djibouti City
ATZ|EG|27.05|31.01|0|Asyut
HBE|EG|30.93|29.70|0|Alexandria
CAI|EG|30.11|31.40|0|Cairo
CCE|EG|30.06|31.84|1|New Cairo
LXR|EG|25.67|32.71|0|Luxor
PSD|EG|31.28|32.24|0|Port Said
SPX|EG|30.11|30.90|0|Al Jiza
ASM|ER|15.29|38.91|1|Asmara
JUB|SS|4.87|31.60|0|Juba
NBO|KE|-1.32|36.93|0|Nairobi
MBA|KE|-4.03|39.59|0|Mombasa
NYK|KE|-0.06|37.04|1|Gathiuru
BEN|LY|32.10|20.27|0|Benina
MJI|LY|32.89|13.29|0|Tripoli
KGL|RW|-1.97|30.14|0|Kigali
ELF|SD|13.61|25.32|1|El Fasher
KSL|SD|15.39|36.33|1|Kassala
UYL|SD|12.05|24.96|1|Nyala
EBD|SD|13.15|30.23|1|El-Obeid
PZU|SD|19.43|37.23|0|Port Sudan
KRT|SD|15.59|32.55|0|Khartoum
WUU|SS|7.73|27.98|1|Wau
DAR|TZ|-6.87|39.21|0|Dar es Salaam
MBI|TZ|-8.92|33.27|1|Mbeya
JRO|TZ|-3.43|37.07|0|Arusha
MWZ|TZ|-2.45|32.94|0|Mwanza
ZNZ|TZ|-6.22|39.22|0|Zanzibar
EBB|UG|0.04|32.44|0|Entebbe
AVR|IN|20.81|77.72|1|Amravati
DXN|IN|28.18|77.61|0|Gautam Buddha Nagar
KTI|KH|11.36|104.92|0|Phnom Penh
TIA|AL|41.41|19.72|0|Rinas
PDV|BG|42.07|24.85|0|Plovdiv
SOF|BG|42.70|23.42|0|Sofia
VAR|BG|43.23|27.83|0|Varna
ZAG|HR|45.74|16.07|0|Velika Gorica
ALC|ES|38.28|-0.56|0|Alicante
LEI|ES|36.84|-2.37|1|Almería
OVD|ES|43.56|-6.03|0|Ranón
ODB|ES|37.84|-4.85|1|Córdoba
BIO|ES|43.30|-2.91|0|Bilbao
BCN|ES|41.30|2.08|0|Barcelona
BJZ|ES|38.89|-6.82|1|Badajoz
GRO|ES|41.90|2.76|0|Girona
GRX|ES|37.19|-3.78|1|Granada
IBZ|ES|38.87|1.37|0|Ibiza
XRY|ES|36.74|-6.06|1|Jerez de la Frontera
LEN|ES|42.59|-5.65|1|La Virgen del Camino
RJL|ES|42.46|-2.32|1|Logroño
MAD|ES|40.49|-3.57|0|Madrid
AGP|ES|36.68|-4.50|0|Málaga
RMU|ES|37.80|-1.12|0|Corvera
PMI|ES|39.55|2.74|0|Palma de Mallorca
PNA|ES|42.77|-1.65|1|Pamplona
REU|ES|41.15|1.17|0|Reus
SLM|ES|40.95|-5.50|1|Salamanca
SCQ|ES|42.90|-8.42|0|Santiago de Compostela
VLC|ES|39.49|-0.48|0|Valencia
VLL|ES|41.71|-4.85|1|Valladolid
VIT|ES|42.88|-2.72|1|Alava
ZAZ|ES|41.67|-1.04|0|Zaragoza
SVQ|ES|37.42|-5.89|0|Seville
TLS|FR|43.63|1.36|0|Toulouse
LYS|FR|45.73|5.09|0|Colombier-Saugnieu
MRS|FR|43.44|5.21|0|Marignane
NCE|FR|43.66|7.22|0|Nice
CDG|FR|49.01|2.55|0|Paris
ORY|FR|48.73|2.36|0|Paris
NTE|FR|47.15|-1.61|0|Nantes
SXB|FR|48.54|7.63|0|Strasbourg
ATH|GR|37.94|23.94|0|Spata-Artemida
SKG|GR|40.52|22.97|0|Thessaloniki
BUD|HU|47.43|19.26|0|Budapest
BRI|IT|41.14|16.76|0|Bari
CTA|IT|37.47|15.07|0|Catania
PMO|IT|38.18|13.09|0|Palermo
MXP|IT|45.63|8.73|0|Ferno
TRN|IT|45.20|7.65|0|Caselle Torinese
GOA|IT|44.41|8.84|0|Genova
BLQ|IT|44.54|11.29|0|Bologna
VCE|IT|45.51|12.35|0|Venezia
FCO|IT|41.80|12.25|0|Rome
NAP|IT|40.89|14.29|0|Napoli
FLR|IT|43.81|11.20|0|Firenze
LJU|SI|46.22|14.46|0|Zgornji Brnik
OSR|CZ|49.70|18.11|0|Mošnov
PRG|CZ|50.10|14.26|0|Prague
BRQ|CZ|49.15|16.69|1|Brno
TLV|IL|32.01|34.89|0|Tel Aviv
GRZ|AT|46.99|15.44|0|Feldkirchen bei Graz
INN|AT|47.26|11.34|0|Innsbruck
KLU|AT|46.64|14.34|0|Klagenfurt am Wörthersee
LNZ|AT|48.24|14.19|0|Linz
SZG|AT|47.79|13.00|0|Salzburg
VIE|AT|48.11|16.57|0|Vienna
FAO|PT|37.02|-7.97|0|Faro
FNC|PT|32.70|-16.77|0|Funchal
OPO|PT|41.25|-8.68|0|Porto
LIS|PT|38.78|-9.14|0|Lisbon
VSE|PT|40.73|-7.89|1|Viseu
SJJ|BA|43.82|18.33|0|Sarajevo
GHV|RO|45.71|25.52|0|Brașov
CND|RO|44.36|28.49|0|Constanța
CLJ|RO|46.79|23.69|0|Cluj-Napoca
CRA|RO|44.32|23.89|0|Craiova
IAS|RO|47.18|27.62|0|Iaşi
OTP|RO|44.57|26.10|0|Otopeni
TSR|RO|45.81|21.34|0|Timişoara
GVA|CH|46.24|6.11|0|Geneva
LUG|CH|46.00|8.91|1|Agno
BRN|CH|46.91|7.50|1|Bern
ZRH|CH|47.46|8.55|0|Zurich
ESB|TR|40.13|33.00|0|Ankara
AYT|TR|36.90|30.80|0|Antalya
GZT|TR|36.95|37.48|0|Gaziantep
KYA|TR|37.98|32.56|0|Konya
VAS|TR|39.81|36.90|1|Sivas
MLX|TR|38.44|38.09|1|Malatya
ASR|TR|38.77|35.50|0|Kayseri
DNZ|TR|37.79|29.70|1|Denizli
ADB|TR|38.29|27.16|0|Gaziemir
AOE|TR|39.81|30.52|0|Eskişehir
EZS|TR|38.60|39.28|1|Elazığ
DIY|TR|37.89|40.20|1|Diyarbakır
ERZ|TR|39.96|41.17|1|Erzurum
VAN|TR|38.47|43.33|1|Van
BAL|TR|37.93|41.12|1|Batman
GNY|TR|37.45|38.90|0|Şanlıurfa
COV|TR|36.89|35.07|0|Tarsus
SZF|TR|41.25|36.57|1|Samsun
SAW|TR|40.90|29.31|0|Pendik
IST|TR|41.27|28.73|0|Istanbul
RMO|MD|46.93|28.93|0|Chişinău
SKP|MK|41.96|21.62|0|Ilinden
BEG|RS|44.82|20.31|0|Belgrade
INI|RS|43.34|21.86|0|Niš
LZG|CN|31.50|106.03|1|Nanchong
BTS|SK|48.17|17.21|0|Bratislava
SDQ|DO|18.43|-69.67|0|Santo Domingo
STI|DO|19.40|-70.60|0|Santiago
GUA|GT|14.58|-90.53|0|Guatemala City
SAP|HN|15.45|-87.92|0|San Pedro Sula
XPL|HN|14.38|-87.62|0|Palmerola
KIN|JM|17.94|-76.79|0|Kingston
MBJ|JM|18.50|-77.91|0|Montego Bay
ACA|MX|16.76|-99.75|0|Acapulco
AGU|MX|21.70|-102.32|0|Aguascalientes
CUL|MX|24.77|-107.48|0|Culiacán
CEN|MX|27.39|-109.83|1|Ciudad Obregón
CJS|MX|31.64|-106.43|0|Ciudad Juárez
CUU|MX|28.70|-105.96|0|Chihuahua
CVM|MX|23.70|-98.96|1|Ciudad Victoria
DGO|MX|24.13|-104.53|1|Durango
TPQ|MX|21.42|-104.84|1|Tepic
GDL|MX|20.52|-103.31|0|Guadalajara
HMO|MX|29.09|-111.05|0|Hermosillo
SLW|MX|25.54|-100.93|1|Saltillo
LMM|MX|25.69|-109.08|1|Los Mochis
BJX|MX|20.99|-101.48|0|Silao
MAM|MX|25.77|-97.53|1|Matamoros
MID|MX|20.93|-89.65|0|Mérida
MXL|MX|32.63|-115.24|1|Mexicali
MLM|MX|19.85|-101.03|0|Morelia
MEX|MX|19.44|-99.07|0|Mexico City
MTY|MX|25.78|-100.11|0|Monterrey
MZT|MX|23.16|-106.26|0|Mazatlàn
NLD|MX|27.44|-99.57|1|Nuevo Laredo
OAX|MX|17.00|-96.73|0|Oaxaca
PBC|MX|19.16|-98.37|0|Puebla
UPN|MX|19.40|-102.04|1|Uruapan
QRO|MX|20.62|-100.19|0|Querétaro
REX|MX|26.01|-98.23|1|Reynosa
SLP|MX|22.26|-100.94|1|San Luis Potosí
TRC|MX|25.56|-103.40|1|Torreón
TGZ|MX|16.56|-93.03|1|Tuxtla Gutiérrez
TIJ|MX|32.54|-116.97|0|Tijuana
TAM|MX|22.29|-97.87|1|Ciudad Madero
CUN|MX|21.04|-86.87|0|Cancún
VSA|MX|17.99|-92.82|0|Villahermosa
VER|MX|19.14|-96.19|0|Veracruz
MGA|NI|12.14|-86.17|0|Managua
PTY|PA|9.07|-79.38|0|Tocumen
SJO|CR|9.99|-84.21|0|San José
SAL|SV|13.44|-89.06|0|San Salvador
CAP|HT|19.73|-72.20|0|Cap Haitien
PAP|HT|18.58|-72.29|0|Port-au-Prince
CMW|CU|21.42|-77.85|0|Camaguey
SCU|CU|19.97|-75.84|0|Santiago
HAV|CU|22.99|-82.41|0|Havana
HOG|CU|20.79|-76.32|0|Holguin
SNU|CU|22.49|-79.94|0|Santa Clara
FPO|BS|26.56|-78.70|0|Freeport
NAS|BS|25.04|-77.47|0|Nassau
AKL|NZ|-37.01|174.79|0|Auckland
CHC|NZ|-43.49|172.53|0|Christchurch
DUD|NZ|-45.93|170.20|1|Dunedin
NPL|NZ|-39.01|174.18|1|New Plymouth
NPE|NZ|-39.47|176.87|1|Napier
NSN|NZ|-41.30|173.22|1|Nelson
IVC|NZ|-46.41|168.31|1|Invercargill
PMR|NZ|-40.32|175.62|1|Palmerston North
ROT|NZ|-38.11|176.32|1|Rotorua
TRG|NZ|-37.67|176.20|1|Tauranga
WLG|NZ|-41.33|174.81|0|Wellington
WRE|NZ|-35.77|174.36|1|Whangarei
WAG|NZ|-39.96|175.02|1|Wanganui
HEA|AF|34.21|62.23|0|Guzara
KBL|AF|34.57|69.21|0|Kabul
KDH|AF|31.51|65.85|0|Kandahar
MZR|AF|36.70|67.21|0|Mazar-i-Sharif
AHB|SA|18.24|42.66|0|Abha
HOF|SA|25.29|49.49|0|Hofuf
DMM|SA|26.47|49.80|0|Ad Dammam
ELQ|SA|26.30|43.77|0|Qassim
HAS|SA|27.44|41.69|0|Hail
JED|SA|21.68|39.16|0|Jeddah
MED|SA|24.55|39.71|0|Medina
EAM|SA|17.61|44.42|1|Najran
AQI|SA|28.34|46.13|0|Qaisumah
RUH|SA|24.96|46.70|0|Riyadh
TUU|SA|28.37|36.62|0|Tabuk
TIF|SA|21.48|40.54|0|Taif
ABD|IR|30.37|48.23|0|Abadan
AWZ|IR|31.34|48.76|0|Ahvaz
KSH|IR|34.35|47.16|1|Kermanshah
KHD|IR|33.44|48.28|1|Khoram Abad Airport
SDG|IR|35.25|47.01|1|Sanandaj Airport
IFN|IR|32.76|51.88|0|Isfahan
RAS|IR|37.32|49.62|1|Rasht
HDM|IR|34.87|48.56|1|Hamadan
IKA|IR|35.42|51.15|0|Tehran
THR|IR|35.69|51.31|0|Tehran
PYK|IR|35.78|50.83|0|Karaj
BND|IR|27.22|56.38|0|Bandar Abbas
KER|IR|30.27|56.95|0|Kerman
MHD|IR|36.23|59.64|0|Mashhad
SRY|IR|36.64|53.19|1|Sari
SYZ|IR|29.54|52.59|0|Shiraz
ADU|IR|38.33|48.42|1|Ardabil
OMH|IR|37.67|45.07|1|Urmia
TBZ|IR|38.13|46.24|0|Tabriz
AZD|IR|31.90|54.28|1|Yazd
ZAH|IR|29.48|60.91|0|Zahedan
ADJ|JO|31.97|35.99|0|Amman
KWI|KW|29.22|47.97|0|Kuwait City
BEY|LB|33.82|35.49|0|Beirut
AUH|AE|24.44|54.65|0|Abu Dhabi
AAN|AE|24.26|55.61|0|Al Ain
DXB|AE|25.25|55.37|0|Dubai
FJR|AE|25.11|56.33|0|Fujairah
MCT|OM|23.60|58.29|0|Muscat
LYP|PK|31.36|73.00|0|Faisalabad
ISB|PK|33.55|72.83|0|Attock
KHI|PK|24.91|67.16|0|Karachi
LHE|PK|31.52|74.40|0|Lahore
MUX|PK|30.20|71.42|0|Multan
WNS|PK|26.22|68.39|1|Nawabashah
PEW|PK|33.99|71.51|0|Peshawar
UET|PK|30.25|66.94|0|Quetta
RYK|PK|28.38|70.28|1|Rahim Yar Khan
SKZ|PK|27.72|68.79|1|Sukkur
SKT|PK|32.54|74.36|0|Sialkot
BGW|IQ|33.26|44.23|0|Baghdad
EBL|IQ|36.24|43.95|0|Arbil
KIK|IQ|35.47|44.35|0|Kirkuk
BSR|IQ|30.55|47.66|0|Basra
NJF|IQ|31.99|44.41|0|Najaf
ISU|IQ|35.56|45.32|1|Sulaymaniyah
ALP|SY|36.18|37.23|0|Aleppo
DAM|SY|33.41|36.52|0|Damascus
DOH|QA|25.27|51.61|0|Doha
ADE|YE|12.83|45.03|0|Aden
RIY|YE|14.66|49.38|0|Mukalla
SAH|YE|15.48|44.22|0|Sanaa
TAI|YE|13.69|44.14|1|Taiz
KHH|TW|22.58|120.35|0|Kaohsiung
RMQ|TW|24.26|120.62|0|Taichung
TNN|TW|22.95|120.21|0|Tainan
TPE|TW|25.08|121.23|0|Taoyuan
HUN|TW|24.02|121.62|0|Hualien City
NRT|JP|35.77|140.39|0|Narita
MMJ|JP|36.17|137.92|1|Matsumoto
IBR|JP|36.18|140.41|0|Omitama
KIX|JP|34.43|135.24|0|Osaka
CTS|JP|42.77|141.69|0|Sapporo
HKD|JP|41.77|140.82|0|Hakodate
AKJ|JP|43.67|142.45|1|Higashikagura
FUK|JP|33.59|130.45|0|Fukuoka
KOJ|JP|31.80|130.72|0|Kagoshima
KMI|JP|31.88|131.45|0|Miyazaki
KKJ|JP|33.85|131.04|0|Kitakyushu
KMJ|JP|32.84|130.85|0|Kumamoto
NGS|JP|32.92|129.91|0|Nagasaki
NGO|JP|34.86|136.80|0|Tokoname
KMQ|JP|36.39|136.41|0|Kanazawa
FSZ|JP|34.80|138.19|0|Makinohara
HIJ|JP|34.44|132.92|0|Hiroshima
OKJ|JP|34.76|133.85|0|Okayama
KCZ|JP|33.55|133.67|0|Nankoku
MYJ|JP|33.83|132.70|0|Matsuyama
TAK|JP|34.21|134.02|0|Takamatsu
AOJ|JP|40.73|140.69|0|Aomori
FKS|JP|37.23|140.43|1|Sukagawa
HNA|JP|39.43|141.13|1|Hanamaki
AXT|JP|39.62|140.22|1|Akita
KIJ|JP|37.95|139.11|0|Niigata
SDJ|JP|38.14|140.92|0|Natori
HND|JP|35.55|139.79|0|Tokyo
MWX|KR|34.99|126.38|0|Muan
KUV|KR|35.90|126.62|1|Gunsan
RSU|KR|34.84|127.62|1|Yeosu
CJU|KR|33.51|126.49|0|Jeju City
PUS|KR|35.18|128.94|0|Busan
ICN|KR|37.47|126.45|0|Seoul
TAE|KR|35.89|128.66|0|Daegu
CJJ|KR|36.72|127.50|0|Cheongju
OKA|JP|26.19|127.64|0|Naha
MNL|PH|14.51|121.02|0|Manila
CBO|PH|7.16|124.21|1|Datu Odin Sinsuat
DVO|PH|7.13|125.65|0|Davao
BXU|PH|8.95|125.48|1|Butuan
GES|PH|6.06|125.10|0|General Santos
CGY|PH|8.61|124.46|0|Laguindingan
ZAM|PH|6.92|122.06|0|Zamboanga
CYZ|PH|16.93|121.75|1|Cauayan City
BCD|PH|10.78|123.02|0|Bacolod City
ILO|PH|10.83|122.49|0|Cabatuan
CEB|PH|10.31|123.98|0|Cebu City
PRA|AR|-31.79|-60.48|1|Parana
ROS|AR|-32.90|-60.78|0|Rosario
SFN|AR|-31.71|-60.81|1|Santa Fe
COR|AR|-31.31|-64.21|0|Cordoba
EZE|AR|-34.82|-58.54|0|Buenos Aires
MDZ|AR|-32.83|-68.79|0|Mendoza
SDE|AR|-27.77|-64.31|1|Santiago del Estero
TUC|AR|-26.84|-65.10|0|San Miguel de Tucumán
UAQ|AR|-31.57|-68.42|1|San Juan
RES|AR|-27.45|-59.06|0|Resistencia
PSS|AR|-27.39|-55.97|1|Posadas
SLA|AR|-24.86|-65.49|0|Salta
JUJ|AR|-24.39|-65.10|0|San Salvador de Jujuy
BHI|AR|-38.73|-62.17|1|Bahía Blanca
MDQ|AR|-37.93|-57.57|1|Mar del Plata
JTC|BR|-22.16|-49.07|1|Bauru
AJU|BR|-10.98|-37.07|1|Aracaju
BEL|BR|-1.38|-48.48|0|Belém
BSB|BR|-15.87|-47.92|0|Brasília
CAC|BR|-25.00|-53.50|1|Cascavel
CNF|BR|-19.64|-43.97|0|Belo Horizonte
CGR|BR|-20.47|-54.67|1|Campo Grande
CAW|BR|-21.70|-41.30|1|Campos dos Goytacazes
CWB|BR|-25.53|-49.18|0|Curitiba
CGB|BR|-15.65|-56.12|0|Cuiabá
MAO|BR|-3.04|-60.05|0|Manaus
IGU|BR|-25.59|-54.49|0|Foz do Iguaçu
FLN|BR|-27.67|-48.55|0|Florianópolis
FOR|BR|-3.78|-38.53|0|Fortaleza
GIG|BR|-22.81|-43.25|0|Rio De Janeiro
GYN|BR|-16.63|-49.22|0|Goiânia
GRU|BR|-23.43|-46.47|0|São Paulo
GVR|BR|-18.90|-41.98|1|Governador Valadares
JDF|BR|-21.79|-43.39|1|Juiz de Fora
JPA|BR|-7.15|-34.95|0|João Pessoa
CPV|BR|-7.27|-35.90|1|Campina Grande
VCP|BR|-23.01|-47.13|0|Campinas
LDB|BR|-23.33|-51.13|1|Londrina
MGF|BR|-23.48|-52.02|1|Maringá
MOC|BR|-16.71|-43.82|1|Montes Claros
MCZ|BR|-9.51|-35.79|0|Maceió
MCP|BR|0.05|-51.07|1|Macapá
NVT|BR|-26.88|-48.65|0|Navegantes
POA|BR|-29.99|-51.17|0|Porto Alegre
PGZ|BR|-25.18|-50.14|1|Ponta Grossa
PET|BR|-31.72|-52.33|1|Pelotas
PVH|BR|-8.71|-63.90|0|Porto Velho
RBR|BR|-9.87|-67.89|0|Rio Branco
REC|BR|-8.13|-34.92|0|Recife
RAO|BR|-21.13|-47.77|1|Ribeirão Preto
NAT|BR|-5.77|-35.37|0|Natal
SJK|BR|-23.23|-45.86|1|São José Dos Campos
SLZ|BR|-2.59|-44.24|0|São Luís
SJP|BR|-20.82|-49.41|1|São José do Rio Preto
SSA|BR|-12.91|-38.32|0|Salvador
THE|BR|-5.06|-42.82|1|Teresina
UDI|BR|-18.88|-48.23|1|Uberlândia
UBA|BR|-19.77|-47.96|1|Uberaba
VIX|BR|-20.26|-40.28|0|Vitória
SCL|CL|-33.39|-70.79|0|Santiago
ANF|CL|-23.45|-70.45|0|Antofagasta
CCP|CL|-36.77|-73.06|0|Concepcion
CUE|EC|-2.89|-78.98|1|Cuenca
GYE|EC|-2.16|-79.88|0|Guayaquil
UIO|EC|-0.13|-78.35|0|Quito
ASU|PY|-25.24|-57.52|0|Asunción
AGT|PY|-25.46|-54.84|0|Ciudad del Este
AXM|CO|4.45|-75.77|1|Armenia
BGA|CO|7.13|-73.18|1|Bucaramanga
BOG|CO|4.70|-74.15|0|Bogota
BAQ|CO|10.89|-74.78|0|Barranquilla
CUC|CO|7.93|-72.51|1|Cúcuta
CTG|CO|10.44|-75.51|0|Cartagena
CLO|CO|3.54|-76.38|0|Cali
CZU|CO|9.33|-75.29|1|Corozal
IBE|CO|4.42|-75.13|1|Ibagué
MTR|CO|8.82|-75.83|1|Montería
MZL|CO|5.03|-75.46|1|Manizales
NVA|CO|2.95|-75.29|1|Neiva
PEI|CO|4.81|-75.74|1|Pereira
PPN|CO|2.45|-76.61|1|Popayán
PSO|CO|1.40|-77.29|1|Chachagüí
MDE|CO|6.16|-75.42|0|Medellín
VUP|CO|10.44|-73.25|1|Valledupar
CBB|BO|-17.42|-66.18|0|Cochabamba
LPB|BO|-16.51|-68.19|0|La Paz
VVI|BO|-17.64|-63.14|0|Santa Cruz
PCL|PE|-8.38|-74.57|0|Pucallpa
CHM|PE|-9.15|-78.52|1|Chimbote
CIX|PE|-6.79|-79.83|0|Chiclayo
LIM|PE|-12.02|-77.11|0|Lima
JAU|PE|-11.78|-75.47|1|Jauja
IQT|PE|-3.78|-73.31|0|Iquitos
AQP|PE|-16.34|-71.57|0|Arequipa
TRU|PE|-8.08|-79.11|0|Trujillo
TCQ|PE|-18.05|-70.28|1|Tacna
PIU|PE|-5.21|-80.62|1|Piura
CUZ|PE|-13.54|-71.94|0|Cusco
MVD|UY|-34.84|-56.03|0|Ciudad de la Costa
BLA|VE|10.11|-64.69|0|Barcelona
BNS|VE|8.62|-70.21|1|Barinas
BRM|VE|10.04|-69.36|0|Barquisimeto
MAR|VE|10.56|-71.73|0|Maracaibo
PMV|VE|10.91|-63.97|0|Isla Margarita
CCS|VE|10.60|-66.99|0|Maiquetía
MUN|VE|9.75|-63.15|1|Maturín
PZO|VE|8.29|-62.76|0|Guyana City
VLN|VE|10.15|-67.93|0|Valencia
VIG|VE|8.62|-71.67|1|El Vigía
BGI|BB|13.07|-59.49|0|Bridgetown
POS|TT|10.60|-61.34|0|Port of Spain
ALA|KZ|43.35|77.04|0|Almaty
NQZ|KZ|51.03|71.47|0|Astana
DMB|KZ|42.85|71.30|0|Taraz
BSZ|KG|43.06|74.48|0|Bishkek
CIT|KZ|42.37|69.48|0|Shymkent
KGF|KZ|49.67|73.33|0|Karaganda
KZO|KZ|44.71|65.59|0|Kyzylorda
UKK|KZ|50.04|82.50|0|Ust-Kamenogorsk
PWQ|KZ|52.19|77.07|0|Pavlodar
PLX|KZ|50.35|80.23|0|Semey
AKX|KZ|50.25|57.20|0|Aktobe
GYD|AZ|40.47|50.05|0|Baku
GNJ|AZ|40.74|46.32|0|Ganja
EVN|AM|40.15|44.40|0|Yerevan
TBS|GE|41.67|44.95|0|Tbilisi
KHV|RU|48.53|135.19|1|Khabarovsk
KXK|RU|50.41|136.93|1|Komsomolsk-on-Amur
VVO|RU|43.40|132.15|0|Artyom
HTA|RU|52.03|113.31|0|Chita
BTK|RU|56.37|101.70|1|Bratsk
IKT|RU|52.27|104.40|0|Irkutsk
UUD|RU|51.81|107.44|0|Ulan Ude
ARH|RU|64.60|40.72|1|Archangelsk
LED|RU|59.80|30.26|0|St. Petersburg
MMK|RU|68.78|32.75|0|Murmansk
PES|RU|61.89|34.15|1|Petrozavodsk
CEE|RU|59.27|38.02|1|Cherepovets
BQT|BY|52.11|23.90|0|Brest
GME|BY|52.53|31.02|1|Gomel
KGD|RU|54.89|20.60|0|Kaliningrad
MSQ|BY|53.89|28.04|0|Minsk
MVQ|BY|53.95|30.10|1|Mogilev
BAX|RU|53.36|83.54|0|Barnaul
KEJ|RU|55.27|86.11|0|Kemerovo
KJA|RU|56.18|92.49|0|Krasnoyarsk
OVB|RU|55.02|82.62|0|Novosibirsk
OMS|RU|54.96|73.31|0|Omsk
TOF|RU|56.38|85.21|0|Tomsk
NOZ|RU|53.81|86.88|1|Novokuznetsk
KRR|RU|45.03|39.17|0|Krasnodar
GRV|RU|43.39|45.70|0|Grozny
MCX|RU|42.82|47.65|0|Makhachkala
MRV|RU|44.23|43.08|0|Mineralnyye Vody
STW|RU|45.11|42.11|1|Stavropol
AER|RU|43.45|39.96|0|Sochi
ASF|RU|46.28|48.01|0|Astrakhan
VOG|RU|48.78|44.34|0|Volgograd
CEK|RU|55.30|61.50|0|Chelyabinsk
MQF|RU|53.39|58.76|0|Magnitogorsk
IJK|RU|56.83|53.46|1|Izhevsk
KVX|RU|58.50|49.35|1|Kirov
PEE|RU|57.91|56.02|0|Perm
SGC|RU|61.34|73.41|0|Surgut
SVX|RU|56.74|60.80|0|Yekaterinburg
TJM|RU|57.18|65.33|0|Tyumen
KRO|RU|55.48|65.42|1|Kurgan
ASB|TM|37.99|58.36|0|Ashgabat
DYU|TJ|38.54|68.82|0|Dushanbe
NMA|UZ|40.98|71.56|1|Namangan
AZN|UZ|40.73|72.29|1|Andijan
SKD|UZ|39.70|66.98|0|Samarkand
TAS|UZ|41.26|69.28|0|Tashkent
IWA|RU|56.94|40.94|1|Ivanovo
ZIA|RU|55.55|38.15|0|Moscow
DME|RU|55.41|37.91|0|Moscow
IAR|RU|57.56|40.16|0|Tunoshna
SVO|RU|55.98|37.39|0|Moscow
VOZ|RU|51.81|39.23|1|Voronezh
VKO|RU|55.59|37.26|0|Moscow
GOJ|RU|56.23|43.79|0|Nizhny Novgorod
KZN|RU|55.61|49.28|0|Kazan
NBC|RU|55.56|52.09|1|Nizhnekamsk
CSY|RU|56.09|47.35|1|Cheboksary
ULV|RU|54.27|48.23|1|Ulyanovsk
REN|RU|51.79|55.46|1|Orenburg
PEZ|RU|53.11|45.02|1|Penza
SKX|RU|54.13|45.21|0|Saransk
GSV|RU|51.71|46.17|0|Saratov
UFA|RU|54.56|55.87|0|Ufa
KUF|RU|53.50|50.16|0|Samara
REW|IN|24.50|81.22|1|Rewa
AMD|IN|23.08|72.63|0|Ahmedabad
IXU|IN|19.86|75.40|1|Aurangabad
BOM|IN|19.09|72.87|0|Mumbai
BDQ|IN|22.34|73.23|0|Vadodara
BHO|IN|23.29|77.34|0|Bhopal
HBX|IN|15.36|75.08|1|Hubballi
HSR|IN|22.38|71.04|0|Rajkot
IDR|IN|22.72|75.80|0|Indore
JLR|IN|23.18|80.05|1|Jabalpur
JGA|IN|22.47|70.01|1|Jamnagar
KLH|IN|16.66|74.29|1|Kolhapur
LTU|IN|18.41|76.46|1|Latur
NDC|IN|19.18|77.32|1|Nanded
NAG|IN|21.09|79.05|0|Nagpur
ISK|IN|20.12|73.91|0|Nashik
PNQ|IN|18.58|73.92|0|Pune
RPR|IN|21.18|81.74|1|Raipur
SAG|IN|19.69|74.37|0|Kakadi
STV|IN|21.12|72.74|0|Surat
UDR|IN|24.62|73.90|1|Udaipur
RML|LK|6.82|79.89|0|Colombo
IXB|IN|26.68|88.33|0|Siliguri
VNS|IN|25.45|82.86|0|Varanasi
BBI|IN|20.25|85.81|0|Bhubaneswar
PAB|IN|21.99|82.11|1|Bilaspur
CCU|IN|22.65|88.45|0|Kolkata
RDP|IN|23.62|87.24|1|Durgapur
DBR|IN|26.19|85.92|1|Darbhanga
GAU|IN|26.11|91.59|0|Guwahati
GAY|IN|24.74|84.95|1|Gaya
AJL|IN|23.84|92.62|1|Aizawl
PAT|IN|25.59|85.09|1|Patna
IXR|IN|23.31|85.32|1|Ranchi
UKE|IN|20.10|83.18|1|Bhawanipatna
BZL|BD|22.80|90.30|1|Barisal
CGP|BD|22.25|91.81|0|Chattogram
DAC|BD|23.84|90.40|0|Dhaka
JSR|BD|23.18|89.16|1|Jashore
RJH|BD|24.44|88.62|1|Rajshahi
SPD|BD|25.76|88.91|1|Saidpur
HKG|HK|22.31|113.91|0|Hong Kong
AGR|IN|27.16|77.96|1|Agra
IXD|IN|25.44|81.73|1|Allahabad
ATQ|IN|31.71|74.80|0|Amritsar
BEK|IN|28.42|79.45|1|Bareilly
IXC|IN|30.67|76.79|0|Chandigarh
DED|IN|30.19|78.18|1|Dehradun
DEL|IN|28.56|77.10|0|New Delhi
GWL|IN|26.29|78.23|1|Gwalior
HSS|IN|29.19|75.74|0|Hisar
HWR|IN|30.75|75.63|0|Halwara
JDH|IN|26.25|73.05|1|Jodhpur
JAI|IN|26.82|75.81|0|Jaipur
IXJ|IN|32.69|74.84|1|Jammu
KQH|IN|26.59|74.81|1|Ajmer
LKO|IN|26.76|80.89|0|Lucknow
MZS|IN|28.82|78.92|1|Moradabad
SXR|IN|33.99|74.77|0|Srinagar
MFM|MO|22.15|113.59|0|Nossa Senhora do Carmo
KTM|NP|27.70|85.36|0|Kathmandu
BLR|IN|13.20|77.71|0|Bengaluru
VGA|IN|16.53|80.80|0|Vijayawada
CJB|IN|11.03|77.04|0|Coimbatore
COK|IN|10.15|76.40|0|Kochi
CCJ|IN|11.14|75.96|0|Calicut
GOX|IN|15.74|73.86|0|Mopa
HYD|IN|17.23|78.43|0|Hyderabad
KJB|IN|15.72|78.17|1|Orvakal
IXM|IN|9.83|78.09|1|Madurai
IXE|IN|12.95|74.89|0|Mangaluru
MAA|IN|12.99|80.17|0|Chennai
MYQ|IN|12.23|76.65|1|Mysore
RJA|IN|17.11|81.81|1|Madhurapudi
TIR|IN|13.63|79.54|0|Tirupati
TRZ|IN|10.76|78.72|0|Tiruchirappalli
TRV|IN|8.48|76.92|0|Thiruvananthapuram
VTZ|IN|17.97|83.50|0|Visakhapatnam
BKK|TH|13.68|100.75|0|Bangkok
HPH|VN|20.82|106.72|0|Haiphong
CXR|VN|12.00|109.22|0|Nha Trang
VCA|VN|10.08|105.71|0|Can Tho
DAD|VN|16.04|108.20|0|Da Nang
HAN|VN|21.22|105.81|0|Hanoi
HUI|VN|16.40|107.70|0|Huế
SGN|VN|10.82|106.65|0|Ho Chi Minh City
MDL|MM|21.70|95.98|0|Mandalay
NYT|MM|19.62|96.20|0|Naypyitaw
RGN|MM|16.91|96.13|0|Yangon
UPG|ID|-5.08|119.55|0|Makassar
DPS|ID|-8.75|115.17|0|Kuta
LOP|ID|-8.76|116.28|0|Mataram
PLW|ID|-0.92|119.91|1|Palu
YIA|ID|-7.91|110.06|0|Yogyakarta
BPN|ID|-1.27|116.89|0|Balikpapan
MDC|ID|1.55|124.93|0|Manado
BDJ|ID|-3.44|114.76|0|Banjarbaru
AMQ|ID|-3.71|128.09|0|Ambon
MLG|ID|-7.93|112.71|1|Malang
SOC|ID|-7.52|110.76|0|Surakarta
SUB|ID|-7.38|112.79|0|Surabaya
SRG|ID|-6.97|110.37|0|Semarang
KOE|ID|-10.17|123.67|1|Kupang
KCH|MY|1.49|110.35|0|Kuching
BKI|MY|5.93|116.05|0|Kota Kinabalu
SDK|MY|5.90|118.06|1|Sandakan
TWU|MY|4.31|118.12|1|Tawau
PKU|ID|0.46|101.44|1|Pekanbaru
KJT|ID|-6.65|108.17|1|Kertajati
BDO|ID|-6.90|107.58|1|Bandung
BTH|ID|1.12|104.12|0|Batam
CGK|ID|-6.13|106.66|0|Jakarta
TKG|ID|-5.25|105.18|1|Bandar Lampung
KNO|ID|3.64|98.87|0|Beringin
PNK|ID|-0.15|109.40|0|Pontianak
BKS|ID|-3.86|102.34|1|Bengkulu
PLM|ID|-2.90|104.70|1|Palembang
PDG|ID|-0.79|100.28|0|Padang
BTJ|ID|5.53|95.42|0|Banda Aceh
KBR|MY|6.17|102.29|1|Kota Baharu
KUA|MY|3.78|103.21|1|Kuantan
IPH|MY|4.57|101.09|0|Ipoh
JHB|MY|1.64|103.67|0|Johor Bahru
KUL|MY|2.75|101.71|0|Sepang
TGG|MY|5.38|103.10|1|Kuala Terengganu
PEN|MY|5.30|100.28|0|Penang
SIN|SG|1.35|103.99|0|Singapore
BNE|AU|-27.38|153.12|0|Brisbane
CNS|AU|-16.88|145.75|0|Cairns
MKY|AU|-21.17|149.18|1|Mackay
ROK|AU|-23.38|150.48|1|Rockhampton
TSV|AU|-19.25|146.77|1|Townsville
BDB|AU|-24.91|152.32|1|Bundaberg
WTB|AU|-27.56|151.79|0|Toowoomba
HVB|AU|-25.32|152.88|1|Hervey Bay
HBA|AU|-42.84|147.51|0|Hobart
LST|AU|-41.54|147.21|1|Launceston
MEL|AU|-37.67|144.84|0|Melbourne
ADL|AU|-34.95|138.53|0|Adelaide
DRW|AU|-12.41|130.88|0|Darwin
PQQ|AU|-31.44|152.86|1|Port Macquarie
PER|AU|-31.94|115.97|0|Perth
CBR|AU|-35.31|149.20|1|Canberra
SYD|AU|-33.95|151.18|0|Sydney
TMW|AU|-31.08|150.85|1|Tamworth
NTL|AU|-32.80|151.84|0|Williamtown
PEK|CN|40.08|116.60|0|Beijing
CDE|CN|41.12|118.07|1|Chengde
CIF|CN|42.16|118.84|1|Chifeng
BPE|CN|39.67|119.06|1|Qinhuangdao
DSN|CN|39.49|109.86|0|Ordos
DAT|CN|40.06|113.48|0|Datong
HDG|CN|36.52|114.42|1|Handan
BAV|CN|40.56|110.00|0|Baotou
SJW|CN|38.28|114.70|0|Shijiazhuang
TSN|CN|39.12|117.35|0|Tianjin
TGO|CN|43.56|122.20|1|Tongliao
YCU|CN|35.12|111.03|0|Yuncheng
TYN|CN|37.75|112.63|0|Taiyuan
RLK|CN|40.93|107.74|1|Bayannur
ZQZ|CN|40.74|114.93|1|Zhangjiakou
BHY|CN|21.54|109.29|1|Beihai
CGD|CN|28.92|111.64|1|Changde
FUO|CN|23.08|113.07|1|Foshan
CAN|CN|23.39|113.30|0|Guangzhou
CSX|CN|28.19|113.22|0|Changsha
HNY|CN|26.72|112.62|1|Hengyang
KWL|CN|25.22|110.04|0|Guilin
NNG|CN|22.60|108.18|0|Nanning
SWA|CN|23.55|116.50|0|Jieyang
ZUH|CN|22.01|113.38|0|Zhuhai
SZX|CN|22.64|113.80|0|Shenzhen
WUZ|CN|23.40|111.09|1|Tangbu
YYA|CN|29.31|113.28|1|Yueyang
ZHA|CN|21.48|110.59|0|Zhanjiang
CGO|CN|34.53|113.85|0|Zhengzhou
EHU|CN|30.34|115.04|0|Ezhou
WUH|CN|30.77|114.21|0|Wuhan
SHS|CN|30.29|112.45|1|Jingzhou
LYA|CN|34.74|112.39|0|Luoyang
WDS|CN|32.59|110.91|1|Shiyan
XFN|CN|32.15|112.29|1|Xiangyang
XAI|CN|32.54|114.08|1|Xinyang
YIH|CN|30.55|111.48|1|Yichang
HAK|CN|19.93|110.46|0|Haikou
SYX|CN|18.30|109.41|0|Sanya
RGO|KP|41.43|129.65|1|Hoemun-ri
FNJ|KP|39.22|125.67|0|Pyongyang
DSO|KP|39.75|127.47|1|Sŏndŏng-ni
WOS|KP|39.17|127.49|1|Wonsan
INC|CN|38.32|106.39|0|Yinchuan
JIC|CN|38.54|102.35|1|Jinchang
LHW|CN|36.52|103.62|0|Lanzhou
THQ|CN|34.56|105.86|1|Tianshui
XNN|CN|36.53|102.04|0|Haidong
XIY|CN|34.44|108.76|0|Xi'an
UBN|MN|47.65|106.82|0|Ulaanbaatar
LNJ|CN|23.74|100.03|1|Lincang
LJG|CN|26.68|100.24|0|Lijiang
KMG|CN|25.11|102.94|0|Kunming
XMN|CN|24.54|118.13|0|Xiamen
AQG|CN|30.58|117.05|1|Anqing
KHN|CN|28.86|115.90|0|Nanchang
DOY|CN|37.50|118.79|1|Dongying
FOC|CN|25.93|119.67|0|Fuzhou
HGH|CN|30.24|120.43|0|Hangzhou
HZA|CN|35.21|115.74|1|Heze
JDZ|CN|29.34|117.18|1|Jingdezhen
JNG|CN|35.65|116.74|1|Jining
TNA|CN|36.86|117.22|0|Jinan
LYG|CN|34.41|119.18|0|Lianyungang
HYN|CN|28.56|121.43|1|Taizhou
LYI|CN|35.05|118.41|1|Linyi
NGB|CN|29.83|121.46|0|Ningbo
NKG|CN|31.74|118.87|0|Nanjing
HFE|CN|31.99|116.98|0|Hefei
PVG|CN|31.14|121.81|0|Shanghai
TAO|CN|36.36|120.09|0|Qingdao
JJN|CN|24.80|118.59|0|Quanzhou
HIA|CN|33.79|119.13|0|Huai'an
SQD|CN|28.38|117.96|1|Shangrao
WUX|CN|31.50|120.43|0|Wuxi
WNZ|CN|27.91|120.85|0|Wenzhou
XUZ|CN|34.06|117.56|1|Xuzhou
YTY|CN|32.56|119.72|1|Yangzhou
YNZ|CN|33.43|120.21|0|Yancheng
YNT|CN|37.66|120.98|0|Yantai
YIW|CN|29.34|120.03|0|Yiwu
CKG|CN|29.71|106.65|0|Chongqing
KWE|CN|26.54|106.80|0|Guiyang
LZO|CN|29.03|105.47|1|Luzhou
MIG|CN|31.43|104.74|1|Mianyang
LPF|CN|26.61|104.98|1|Liupanshui
TEN|CN|27.88|109.31|1|Tongren
CTU|CN|30.56|103.95|0|Chengdu
YBP|CN|28.86|104.53|1|Yibin
PZI|CN|26.54|101.80|1|Panzhihua
ZYI|CN|27.81|107.25|1|Zunyi
AKU|CN|41.26|80.29|1|Aksu
NLT|CN|43.43|83.38|1|Xinyuan
KHG|CN|39.54|76.02|0|Kashgar
TLQ|CN|43.03|89.10|1|Turpan
URC|CN|43.91|87.48|0|Ürümqi
YIN|CN|43.96|81.33|1|Ili
AOG|CN|41.11|122.85|1|Anshan
DBC|CN|45.51|123.02|1|Baicheng
CGQ|CN|44.00|125.68|0|Changchun
CHG|CN|41.54|120.43|1|Shuangta
DDG|CN|40.03|124.29|1|Dandong
DTU|CN|48.44|126.13|1|Heihe
HRB|CN|45.62|126.25|0|Harbin
JMU|CN|46.84|130.46|1|Jiamusi
JXA|CN|45.29|131.19|1|Jixi
JNZ|CN|40.94|121.28|1|Jinzhou
MDG|CN|44.53|129.57|1|Mudanjiang
NDG|CN|47.23|123.91|0|Qiqihar
DLC|CN|38.97|121.54|0|Dalian
TNH|CN|42.05|125.73|1|Tonghua
SHE|CN|41.64|123.48|0|Shenyang
YNJ|CN|42.88|129.45|1|Yanji
YKH|CN|40.54|122.36|1|Yingkou`;
