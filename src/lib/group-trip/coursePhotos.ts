// Course photos already in our own storage (tour-it-photos bucket), by course id.
// Left out on purpose: anything with a watermark, a logo, or a satellite view.
export const COURSE_PHOTOS: Record<string, string> = {
  "81744ab7-8c40-4c3f-b2ba-d724d6d278b8": "course-images/arcadian-shores-golf-club--cover.jpg", // Arcadian Shores Golf Club
  "d77234a3-d574-442f-b2a5-b41286230776": "course-images/arizona-national-golf-club--cover.jpg", // Arizona National Golf Club
  "c42131ac-9c1c-4f6b-8323-33623171eb6b": "course-images/babe-zaharias-golf-course--cover.jpg", // Babe Zaharias Golf Course
  "519a24de-0984-41d8-bf2c-e848220570a1": "course-images/519a24de-0984-41d8-bf2c-e848220570a1-cover.jpg", // Bandon Dunes Golf Resort
  "d8f27d04-64cf-4c0b-a4b3-6e16837c2af2": "covers/d8f27d04-64cf-4c0b-a4b3-6e16837c2af2/1780778962206.webp", // Bandon Trails
  "228ddc7e-6f42-4374-b4c8-6c4908e660ca": "covers/228ddc7e-6f42-4374-b4c8-6c4908e660ca/1778301104188.jpeg", // Bass River Golf Course
  "221690eb-d535-41b4-9367-36b5ffa2fe1e": "course-images/bay-hill-golf-club--cover.jpg", // Bay Hill Golf Club
  "d4a339a8-6c02-4847-9c49-d572e310bc38": "course-images/d4a339a8-6c02-4847-9c49-d572e310bc38-cover.jpg", // Belvedere Golf Club
  "ceb95a05-d039-4f2d-ae01-6bdd954d00c1": "covers/ceb95a05-d039-4f2d-ae01-6bdd954d00c1/1774765880086.jpeg", // Bethpage Black
  "95cfb249-ec57-43e8-8994-a791587b5d83": "course-images/95cfb249-ec57-43e8-8994-a791587b5d83-cover.jpg", // Bethpage Red
  "f2031e3b-abaa-42c6-af9d-e0e0bd130c24": "course-images/brickshire-golf-club--cover.jpg", // Brickshire Golf Club
  "2f27785a-9603-40a1-9667-4a3eb1417d6a": "covers/2f27785a-9603-40a1-9667-4a3eb1417d6a/1778576934060.jpeg", // Buffalo Ridge Springs Golf Course
  "eee8127e-8497-4b60-adee-588f6f711277": "course-images/eee8127e-8497-4b60-adee-588f6f711277-cover.jpg", // Cabot Citrus Farms - Karoo
  "fb15840d-9448-4e25-a932-924faf1a4858": "course-images/caledonia-golf-fish-club--cover.jpg", // Caledonia Golf & Fish Club
  "554caa01-a334-42ca-87a5-9094ba9103de": "course-images/captains-golf-course--cover.jpg", // Captains Golf Course
  "448289a9-5fa8-40e2-8d54-05e2821f9ef7": "course-images/cascata-golf-course--cover.jpg", // Cascata Golf Course
  "de175163-fedd-484f-a99f-f1132cad65cc": "covers/de175163-fedd-484f-a99f-f1132cad65cc/1779749978924.jpeg", // Coyote Moon Golf Course
  "add24a40-6489-4a5b-9a77-a4c8e5d44f5e": "course-images/add24a40-6489-4a5b-9a77-a4c8e5d44f5e-cover.jpg", // Crosswater Golf Course
  "c3305d68-59ed-4fc4-9ab3-744c8266968d": "covers/c3305d68-59ed-4fc4-9ab3-744c8266968d/1779725631028.jpeg", // Douglaston Golf Course
  "321da61a-4710-4571-bf4a-d39219886276": "course-images/321da61a-4710-4571-bf4a-d39219886276-cover.jpg", // Edgewood Tahoe Golf Course
  "1e7c4018-6db8-44e5-a508-f61655f34912": "covers/1e7c4018-6db8-44e5-a508-f61655f34912/1779735576113.jpeg", // Eisenhower Park, Red Course
  "cdfa7784-cfc6-4c46-a51d-e7b319164843": "course-images/cdfa7784-cfc6-4c46-a51d-e7b319164843-cover.jpg", // Fallen Oak Golf Course
  "3996132a-2d31-459b-a8c4-8bbb71608ccb": "course-images/fords-colony-country-club-marsh-hawk-cou-cover.jpg", // Ford's Colony Country Club - Marsh Hawk Course
  "edaf7081-e825-4c34-8c8f-afd21849bf02": "course-images/edaf7081-e825-4c34-8c8f-afd21849bf02-cover.jpg", // Forest Dunes Golf Club - The Loop (Black Course)
  "fecd7917-9052-4c94-acb8-432555337b4d": "course-images/fecd7917-9052-4c94-acb8-432555337b4d-cover.jpg", // Forest Dunes Golf Club - The Loop (Red Course)
  "6d5209fc-0c4c-451b-bb4a-4a0b81198c7b": "course-images/6d5209fc-0c4c-451b-bb4a-4a0b81198c7b-cover.jpg", // Forest Dunes Golf Resort
  "0176bb8f-fd35-4ead-951b-d5220d6098dc": "course-images/0176bb8f-fd35-4ead-951b-d5220d6098dc-cover.jpg", // Golden Horseshoe Golf Club Gold Course
  "7bca915e-53e6-4a74-8ffd-758dac255665": "course-images/7bca915e-53e6-4a74-8ffd-758dac255665-cover.jpg", // Golf Courses of Lawsonia
  "189f93b9-8daa-4290-9c58-7b0c06897d8c": "course-images/grayhawk-golf-club-raptor-course--cover.jpg", // Grayhawk Golf Club - Raptor Course
  "4f5fa3c0-9e73-4f65-a62e-690a9000e69a": "course-images/grayhawk-golf-club-talon-course--cover.jpg", // Grayhawk Golf Club - Talon Course
  "23f4c342-aae9-4664-8952-3e01620708a1": "course-images/grayling-country-club--cover.jpg", // Grayling Country Club
  "f035e2f5-19f3-451e-b916-aaf21f3e1ab3": "course-images/f035e2f5-19f3-451e-b916-aaf21f3e1ab3-cover.jpg", // Greenbrier, The Old White TPC
  "ac3d93e6-5613-4341-966b-3f67309bf80a": "covers/ac3d93e6-5613-4341-966b-3f67309bf80a/1777945176338.png", // Harborside International Golf Center (Port)
  "9ae9bc16-a75d-4087-92e3-ca5e09469b5d": "course-images/harborside-international-golf-center--cover.jpg", // Harborside International Golf Center (Starboard)
  "d3d78ea9-cf4a-487b-ba6d-2b6ee6af8008": "course-images/d3d78ea9-cf4a-487b-ba6d-2b6ee6af8008-cover.jpg", // Harbour Town Golf Links
  "cd34cf5f-99db-4e57-ac17-22198f6a166a": "course-images/hilton-head-national-golf-club--cover.jpg", // Hilton Head National Golf Club
  "700c5e1f-4d84-41c5-99a2-d8312493fc33": "course-images/hualalai-golf-club-nicklaus-course--cover.jpg", // Hualalai Golf Club Nicklaus Course
  "2ecaef68-0515-4807-95c1-52b31bce3917": "course-images/2ecaef68-0515-4807-95c1-52b31bce3917-cover.jpg", // Innisbrook Golf Resort
  "14159c1c-8c30-4ac0-81f0-de14abaac91c": "course-images/kearney-hill-golf-links--cover.jpg", // Kearney Hill Golf Links
  "647bbdcd-23ac-4105-9825-1eea55d2222b": "covers/a3edabfe-b2d6-4343-a309-4ae71f178e1b/1774766228663.jpeg", // Kiawah Island Golf Resort - The Ocean Course
  "18ace8b0-d8f6-4552-88a8-5ca00981a8db": "course-images/las-vegas-national-golf-club--cover.jpg", // Las Vegas National Golf Club
  "5adf5169-8f14-44d6-aba8-72486aaafd99": "course-images/5adf5169-8f14-44d6-aba8-72486aaafd99-cover.jpg", // Lookout Mountain Golf Club
  "18e52307-1799-4883-b612-f07d09a3fd20": "course-images/18e52307-1799-4883-b612-f07d09a3fd20-cover.jpg", // Mammoth Dunes
  "e5dc080f-b1eb-4e87-aa1d-aa8429b00fae": "covers/e5dc080f-b1eb-4e87-aa1d-aa8429b00fae/1775052249803.jpeg", // Maple Moor Golf Course
  "46d74396-a80f-40fa-9e03-7d137c68e156": "course-images/mauna-kea-golf-course--cover.jpg", // Mauna Kea Golf Course
  "6f413103-9866-48da-a07d-2b7bdb30a4b2": "course-images/6f413103-9866-48da-a07d-2b7bdb30a4b2-cover.jpg", // May River Golf Course
  "5b669a70-85e8-416e-93a4-9ccfd819bbca": "covers/5b669a70-85e8-416e-93a4-9ccfd819bbca/1781056389367.jpeg", // Mid Pines
  "d4dfe0af-08af-4a25-af70-793502518f6b": "course-images/montague-golf-club--cover.jpg", // Montague Golf Club
  "021cb932-874a-4349-a68d-12bbfa2ff622": "course-images/old-kinderhook-resort-golf-club-spa--cover.jpg", // Old Kinderhook Resort, Golf, Club & Spa
  "2f254d90-0bd7-4cb3-bae4-fb222200cf15": "course-images/2f254d90-0bd7-4cb3-bae4-fb222200cf15-cover.jpg", // Omni La Costa Golf Club
  "a34c08c5-a2d2-4dff-9918-139534068fb0": "course-images/a34c08c5-a2d2-4dff-9918-139534068fb0-cover.jpg", // Ozarks National Golf Course
  "32c84c00-04e7-4303-af18-aafab244b837": "covers/32c84c00-04e7-4303-af18-aafab244b837/1780778273864.jpeg", // Pacific Dunes
  "f8d0d657-bbbf-4932-ae12-defff079bd41": "course-images/painted-desert-golf-club--cover.jpg", // Painted Desert Golf Club
  "04c9a0d3-d87b-4bff-b761-fb35e41b9008": "course-images/04c9a0d3-d87b-4bff-b761-fb35e41b9008-cover.jpg", // Pasatiempo Golf Course
  "c315c05b-57ac-4a36-8c1b-08c615384a9b": "course-images/c315c05b-57ac-4a36-8c1b-08c615384a9b-cover.jpg", // Payne's Valley at Big Cedar Lodge
  "b2d7acf5-7186-4edd-bcee-8def174a0d01": "course-images/b2d7acf5-7186-4edd-bcee-8def174a0d01-cover.jpg", // Pebble Beach Golf Links
  "e6b71e32-c66e-4fae-a80d-e13a57bc62ac": "course-images/e6b71e32-c66e-4fae-a80d-e13a57bc62ac-cover.jpg", // Pine Needles
  "1f7348ef-1d3a-4295-9e07-5e1a6ec978e6": "course-images/pinehills-golf-club--cover.jpg", // Pinehills Golf Club
  "c50c2fa3-7360-4510-82d2-ad91894d1a1b": "course-images/c50c2fa3-7360-4510-82d2-ad91894d1a1b-cover.jpg", // Pinehurst No. 2
  "61a4668d-7ec4-4ef0-882e-53ca3ec04d06": "course-images/61a4668d-7ec4-4ef0-882e-53ca3ec04d06-cover.jpg", // Pinehurst No. 4
  "5ab93b48-963f-4780-96e3-8ec389c52341": "course-images/5ab93b48-963f-4780-96e3-8ec389c52341-cover.jpg", // Pinehurst Resort - No. 10
  "8e19770b-e87c-4e1b-acfa-dce46fc88dc8": "course-images/poppy-hills-golf-course--cover.jpg", // Poppy Hills Golf Course
  "07dc7133-1486-441f-b9b4-e29db65700f1": "course-images/quintero-golf-club--cover.jpg", // Quintero Golf Club
  "aa8c0117-c491-423f-9665-7a132f08f5d2": "course-images/aa8c0117-c491-423f-9665-7a132f08f5d2-cover.jpg", // Rams Hill Golf Club
  "524eb087-4fd5-4aea-a1fa-00131b127cf2": "course-images/524eb087-4fd5-4aea-a1fa-00131b127cf2-cover.jpg", // Red Sky Ranch, Greg Norman Course
  "b9d9b5b3-59e4-4ba3-ae30-552d271fffda": "course-images/b9d9b5b3-59e4-4ba3-ae30-552d271fffda-cover.jpg", // Red Sky Ranch, Tom Fazio Course
  "0c8f8f3a-227f-44f8-8168-ff885b1e933b": "course-images/royal-new-kent-golf-club--cover.jpg", // Royal New Kent Golf Club
  "2a06869f-34ae-41e6-a3c7-5bb68b8a28d3": "course-images/rutland-country-club--cover.jpg", // Rutland Country Club
  "2a98c2b6-2527-4083-9d75-91c303821976": "course-images/2a98c2b6-2527-4083-9d75-91c303821976-cover.jpg", // Sand Hollow Resort
  "574fa1d5-59c2-4e56-a81e-05dda82ca573": "course-images/574fa1d5-59c2-4e56-a81e-05dda82ca573-cover.jpg", // Sand Valley Golf Resort
  "90e036de-6250-4e0e-acb0-2f02df1f34b8": "course-images/90e036de-6250-4e0e-acb0-2f02df1f34b8-cover.jpg", // Sedge Valley at Sand Valley
  "d3937e3e-3764-49f3-a369-8150382bbf05": "covers/d3937e3e-3764-49f3-a369-8150382bbf05/1781056142034.png", // SentryWorld
  "b708e3ba-702c-4f3f-b687-b7fcc3578949": "course-images/b708e3ba-702c-4f3f-b687-b7fcc3578949-cover.jpg", // Shadow Creek Golf Course
  "9d0875df-fcd9-41f1-8838-5d5000bcb721": "course-images/soldier-hollow-golf-course--cover.jpg", // Soldier Hollow Golf Course
  "90a1c0a0-acc6-4ae3-ba77-250a2363d180": "course-images/southbridge-golf-club--cover.jpg", // Southbridge Golf Club
  "fdc31d26-c49c-49ae-b279-ce042eecdca5": "covers/fdc31d26-c49c-49ae-b279-ce042eecdca5/1780798710931.jpeg", // Southern Pines Golf Club
  "1ff5e051-b567-4893-85d7-86e927b749e4": "course-images/spyglass-hill-golf-course--cover.jpg", // Spyglass Hill Golf Course
  "3af1f0ca-7343-4300-bb54-2df13d62d8b1": "course-images/3af1f0ca-7343-4300-bb54-2df13d62d8b1-cover.jpg", // Streamsong Black Course
  "699e3c37-d249-432c-bb81-c07748ca2a8d": "course-images/699e3c37-d249-432c-bb81-c07748ca2a8d-cover.jpg", // Streamsong Blue Course
  "85d5d80b-2686-4195-ad5f-fe746c42673b": "course-images/85d5d80b-2686-4195-ad5f-fe746c42673b-cover.jpg", // Streamsong Red Course
  "a095cd32-4c98-43e1-aa77-11af1b8c26fd": "course-images/sycamore-creek-golf-club--cover.jpg", // Sycamore Creek Golf Club
  "49d6ae55-da62-4050-8358-e5cace7bf610": "course-images/49d6ae55-da62-4050-8358-e5cace7bf610-cover.jpg", // TPC Harding Park
  "799e691f-51ec-42df-83ee-f12f45cd9a05": "course-images/tpc-las-vegas--cover.jpg", // TPC Las Vegas
  "e2569f38-ac05-4f33-be3b-c9fb0a4d5fc4": "course-images/e2569f38-ac05-4f33-be3b-c9fb0a4d5fc4-cover.jpg", // TPC Stadium Golf Course (PGA West)
  "c8009a10-40e9-41fe-820a-d3fc81f6085e": "course-images/c8009a10-40e9-41fe-820a-d3fc81f6085e-cover.jpg", // Tetherow Golf Club
  "606abdb6-3553-49d7-a803-25eaf9082b14": "course-images/thanksgiving-point-golf-club--cover.jpg", // Thanksgiving Point Golf Club
  "9364bb6b-16b8-4d2c-bac6-8c96f88f96e4": "course-images/9364bb6b-16b8-4d2c-bac6-8c96f88f96e4-cover.jpg", // The Cascades
  "4385e725-1068-4dca-a6c7-4bb856d7f7cd": "course-images/4385e725-1068-4dca-a6c7-4bb856d7f7cd-cover.jpg", // The Challenge at Manele
  "d7dc5f33-dfe4-4ac5-b6d4-e4a4a9d56540": "course-images/the-grand-golf-club--cover.jpg", // The Grand Golf Club
  "6a2194c2-fd1e-419f-8026-ffbf4f084162": "course-images/6a2194c2-fd1e-419f-8026-ffbf4f084162-cover.jpg", // The Lido at Sand Valley
  "53dfb968-7c0c-4b8d-aea8-73f5bafe4a88": "course-images/53dfb968-7c0c-4b8d-aea8-73f5bafe4a88-cover.jpg", // The Plantation Course
  "ff964c71-fc86-40b6-ae11-bdb9eb708f78": "course-images/the-ritz-carlton-golf-club--cover.jpg", // The Ritz-Carlton Golf Club
  "8292a39f-5bf2-4f92-8ed2-1f7cf770d8fd": "course-images/8292a39f-5bf2-4f92-8ed2-1f7cf770d8fd-cover.jpg", // Tobacco Road Golf Club
  "7b5cedcc-2b5a-4787-9b7d-995edac43264": "course-images/tokatee-golf-club--cover.jpg", // Tokatee Golf Club
  "a4f292fc-6000-423b-a6d6-5e9c00e72d5f": "course-images/a4f292fc-6000-423b-a6d6-5e9c00e72d5f-cover.jpg", // Torrey Pines South Course
  "a6e5482e-6f27-4270-8c42-859080f08e96": "course-images/a6e5482e-6f27-4270-8c42-859080f08e96-cover.jpg", // Tot Hill Farm
  "4d879f5e-9272-4dd3-be11-9c238ea7dd1f": "course-images/4d879f5e-9272-4dd3-be11-9c238ea7dd1f-cover.jpg", // We-Ko-Pa Golf Club
  "0e3910f2-4c83-4720-937e-83d3c375203b": "course-images/wilmington-island-golf-club--cover.jpg", // Wilmington Island Golf Club
  "38e413cb-8e7f-438f-8816-733d45980bfb": "course-images/woodstock-country-club--cover.jpg", // Woodstock Country Club
  "4458772d-ddf3-4f4e-bbee-65461f9e79b4": "covers/4458772d-ddf3-4f4e-bbee-65461f9e79b4/1774753260437.jpeg", // Wynn Golf Course
  "1ec5d71a-bd1e-4768-8387-aaf91b7dafb8": "course-images/1ec5d71a-bd1e-4768-8387-aaf91b7dafb8-cover.jpg", // Yocha Dehe Golf Club
  "0da8b1ed-ddb5-481c-bb6f-85152baa2863": "course-images/0da8b1ed-ddb5-481c-bb6f-85152baa2863-cover.jpg", // The Prairie Club
  "043c8047-07f4-47cf-9e97-252e86a2e3f8": "course-images/043c8047-07f4-47cf-9e97-252e86a2e3f8-cover.jpg", // Wild Horse Golf Club
  "2a412092-5a01-4e96-9151-20db268d4562": "course-images/2a412092-5a01-4e96-9151-20db268d4562-cover.jpg",
  "317d7a3f-8a3b-40eb-8940-afc235f5d8a4": "course-images/317d7a3f-8a3b-40eb-8940-afc235f5d8a4-cover.jpg",
  "37bc91e6-3741-48dd-b7b9-aa2533578b9c": "course-images/blackwolf-run--cover.jpg",
  "43c72348-ccf7-4770-8c59-c8fc88ec8db4": "course-images/43c72348-ccf7-4770-8c59-c8fc88ec8db4-cover.jpg",
  "8e162b0e-4df0-4f3a-883a-50e7edf41834": "course-images/8e162b0e-4df0-4f3a-883a-50e7edf41834-cover.jpg",
  "a8f6f7de-421f-4693-94af-78f6efd27150": "course-images/erin-hills--cover.jpg",
  "f33f60d3-3b81-4320-a853-c6d73b290195": "course-images/rum-pointe-seaside-golf-links--cover.jpg",
  "182d9238-d951-4f96-8d59-e69a82349ea2": "covers/182d9238-d951-4f96-8d59-e69a82349ea2/1780831546683.webp",
  "98bb7048-3d25-488d-8223-963d73bb50dd": "course-images/98bb7048-3d25-488d-8223-963d73bb50dd-cover.jpg",
  "cdb699ed-a0fc-44fb-a8e0-714a4b4934aa": "course-images/ko-olina-golf-club--cover.jpg",
  "56fb44ef-db2f-424c-8f4c-06908a65edce": "covers/56fb44ef-db2f-424c-8f4c-06908a65edce/1779538692923.png",
  "6b4cce70-2087-4c7b-a16f-b901e53644bd": "course-images/6b4cce70-2087-4c7b-a16f-b901e53644bd-cover.jpg",
  "42aba40d-e9b7-4f04-a6ab-6caf5ffca516": "course-images/42aba40d-e9b7-4f04-a6ab-6caf5ffca516-cover.jpg",
  "e2c3bf39-78bd-4252-bedf-49d81aadb486": "course-images/twisted-dune-golf-club--cover.jpg",
  "4d77455e-1d1f-4bbc-8ffd-63d96330051e": "course-images/4d77455e-1d1f-4bbc-8ffd-63d96330051e-cover.jpg",
  "93d03e3f-19d7-4541-92f7-6dfbb55fdf64": "course-images/hot-springs-country-club--cover.jpg",
  "e25ccd8e-1884-4630-b758-2fc726282f29": "course-images/commonground-golf-course--cover.jpg",
  "43ec89ca-9f9a-47a8-936f-84f956c8f330": "course-images/43ec89ca-9f9a-47a8-936f-84f956c8f330-cover.jpg",
  "37e39612-ed0d-455e-8ee8-fc83b6186f42": "course-images/baytowne-golf-club--cover.jpg",
  "8857a978-1990-4585-a350-8a249115fde7": "covers/8857a978-1990-4585-a350-8a249115fde7/1780616601989.jpeg",
  "d60c5a3f-6b09-481d-9b99-568f1eb3d8ef": "course-images/belgrade-lakes-golf-club--cover.jpg",
  "59796389-831d-4f23-aee4-b7d51335a34d": "course-images/cape-arundel-golf-club--cover.jpg",
  "257b4ec4-5174-4f8b-8110-11daddb112b5": "course-images/eagle-bend-golf-club--cover.jpg",
  "029fd16a-52c2-4502-bff8-a389e3c47e7e": "course-images/sweetens-cove-golf-club--cover.jpg",
  "e7d8259a-56f8-4e95-b113-dee13ea570a3": "course-images/e7d8259a-56f8-4e95-b113-dee13ea570a3-cover.jpg",
  "0e1af11a-86ea-4a27-a231-190916ba01b0": "covers/0e1af11a-86ea-4a27-a231-190916ba01b0/1777512606413.jpeg",
  "4fe6e532-78ae-41b4-b8ee-1bbb4846f26b": "course-images/4fe6e532-78ae-41b4-b8ee-1bbb4846f26b-cover.jpg",
  "e12f7f0b-ce61-4227-b590-ec90788e731e": "course-images/e12f7f0b-ce61-4227-b590-ec90788e731e-cover.jpg",
};
