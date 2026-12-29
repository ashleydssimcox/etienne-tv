/* The Étienne TV: villa settings. Change things here, not in app.js. */
var ETIENNE_CONFIG = {
  // The welcome name comes from the current reservation in ops.theetienne.com
  // (Supabase function get_tv_greeting). This key is the public "publishable" key, safe to ship.
  supabaseUrl: 'https://cxryccvdunfmhyhlrfyf.supabase.co',
  // Where the page's own files (and the photos in web/img) are served from.
  assetBase: 'https://ashleydssimcox.github.io/etienne-tv/web/',
  supabaseKey: 'sb_publishable_ZWA3j-rd5XZrBbU5BbpeSg_3T0ck-f7',

  // This TV's name, as guests see it in AirPlay and Chromecast lists.
  roomName: 'The Étienne · Lounge',

  villaPhone: '+66 (0) 94 374 6592',
  weather: { lat: 9.5357, lon: 99.9357 },

  // Staff PIN for the hidden staff menu (Android/Sony only: settings, reset for next guest).
  staffPin: '1042',

  homeTiles: [
    { label: 'Villa Guide', eyebrow: 'Everything you need', screen: 'guide' },
    { label: 'Dining & Experiences', eyebrow: 'Menus, drinks & island experiences', screen: 'dining' },
    { label: 'Live TV', eyebrow: 'Worldwide channels', screen: 'tv' },
    { label: 'Music', eyebrow: 'Listen & unwind', screen: 'music' },
    { label: 'Streaming', eyebrow: 'Your favourite services', screen: 'streaming' },
    { label: 'Share Your Screen', eyebrow: 'iPhone, iPad & Android', screen: 'share' }
  ],

  // Streaming apps. "tizen" is a list of Samsung app ids to try in order (they differ by TV year);
  // "android" is the Google TV package name. The Sony build only allows the apps listed here.
  // logo: a single-colour logo in web/img/logos (fetched by .github/workflows/fetch-logos.yml). Without one,
  // the tile shows the app name in the serif instead.
  apps: [
    { key: 'netflix', logo: 'img/logos/netflix.svg', name: 'Netflix', eyebrow: 'Films & series', tizen: ['11101200001', '3201907018807'], android: 'com.netflix.ninja' },
    { key: 'youtube', logo: 'img/logos/youtube.svg', name: 'YouTube', eyebrow: 'Watch & discover', tizen: ['111299001912'], android: 'com.google.android.youtube.tv' },
    { key: 'disney', name: 'Disney+', eyebrow: 'Stories for everyone', tizen: ['3201901017640', 'fiZNCxMSEA.hotstar'], android: 'com.disney.disneyplus' }, // global Disney+ app first (Thailand moved to it in 2026), the old Disney+ Hotstar app as a fallback
    { key: 'prime', logo: 'img/logos/prime.svg', name: 'Prime Video', tizenName: 'Amazon', eyebrow: 'Movies & originals', tizen: ['evKhCgZelL.AmazonIgnitionLauncher2', '3201512006785', '3201910019365'], android: 'com.amazon.amazonvideo.livingroom' },
    { key: 'max', logo: 'img/logos/max.svg', name: 'Max', tizenName: 'HBO Max', eyebrow: 'Premium entertainment', tizen: ['5b8c3eb16b.BeamCTVDev'], android: 'com.wbd.stream' },
    { key: 'spotify', logo: 'img/logos/spotify.svg', name: 'Spotify', eyebrow: 'Your music', tizen: ['3201606009684'], android: 'com.spotify.tv.android' },
    // On the Music page only. Apple Music is not offered on every older Samsung; the Sony has it on Google TV.
    { key: 'applemusic', logo: 'img/logos/applemusic.svg', name: 'Apple Music', eyebrow: 'Your music', tizen: ['3201908019041'], android: 'com.apple.android.music', musicOnly: true }
  ],
  // The apps at the end of the Music carousel, under "Your own music".
  ownMusic: ['spotify', 'applemusic'],

  // Live TV. Channels with "streams" play inside the screen over the internet.
  // Streams are tried in order: "hls" is a direct stream link (usually ending .m3u8), "youtube" is the
  // channel's own YouTube live stream (the channel ID). Add a second stream line as a backup if you have one.
  // The channels below are the broadcasters' own free streams (checked 24-Dec-2026). On the 2017 Samsung,
  // TNN 16 and Sky News (YouTube streams) do not play; check them on the Sony.
  // A category with no channels in its list is hidden on the TV.
  channels: {

    'Home Use': { note: 'Removed before launch', list: [
      // --- UK main ---
      { name: 'BBC One', detail: 'General entertainment · UK', short: 'BBC1', epgId: 'BBCOneLondonHD.uk', streams: [
        { type: 'hls', url: 'https://r.eu.cdn-redge.media/livehls/oeu/mt/live/bbc_one/live.livx/playlist.m3u8' },
        { type: 'hls', url: 'https://vs-hls-push-uk-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_one_london/mobile_wifi_main_hd_abr_v2.m3u8' }
      ] },
      { name: 'BBC Two', detail: 'General entertainment · UK', short: 'BBC2', epgId: 'BBCTwoHD.uk', streams: [
        { type: 'hls', url: 'https://n-5-1.eu.cdn-redge.media/livehls/oeu/mt/live/bbc_two/live.livx/playlist.m3u8' },
        { type: 'hls', url: 'https://vs-hls-pushb-uk-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_two_hd/mobile_wifi_main_hd_abr_v2.m3u8' }
      ] },
      { name: 'BBC Four', detail: 'Culture & documentaries · UK', short: 'BBC4', epgId: 'BBCFourHD.uk', streams: [
        { type: 'hls', url: 'https://r.eu.cdn-redge.media/livehls/oeu/mt/live/bbc_four/live.livx/playlist.m3u8' }
      ] },
      { name: 'ITV1', detail: 'General entertainment · UK', short: 'ITV', epgId: 'ITV1London.uk', preferNative: true, streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/ITV-1/index.m3u8' }
      ] },
      { name: 'ITV2', detail: 'Entertainment · UK', short: 'ITV2', epgId: 'ITV2.uk', preferNative: true, streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/ITV-2/index.m3u8' }
      ] },
      { name: 'ITV3', detail: 'Drama & entertainment · UK', short: 'ITV3', epgId: 'ITV3.uk', preferNative: true, streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/ITV-3/index.m3u8' }
      ] },
      { name: 'ITV4', detail: 'Sport & entertainment · UK', short: 'ITV4', epgId: 'ITV4.uk', preferNative: true, streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/ITV-4/index.m3u8' }
      ] },
      { name: 'Channel 4', detail: 'General entertainment · UK', short: 'C4', epgId: 'Channel4London.uk', streams: [
        { type: 'hls', url: 'https://r.eu.cdn-redge.media/livehls/oeu/mt/live/channel_4/live.livx/playlist.m3u8' }
      ] },
      { name: 'E4', detail: 'Entertainment · UK (Home test)', short: 'E4', epgId: 'E4.uk', preferNative: true, streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/E4/index.m3u8' }
      ] },
      { name: 'Channel 5', detail: 'General entertainment · UK (Home test)', short: 'C5', epgId: '5.uk', preferNative: true, streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/Channel-5/index.m3u8' }
      ] },
      { name: 'BBC Three', detail: 'Entertainment · UK (Home test)', short: 'BBC3', epgId: 'BBCThree.uk', preferNative: true, streams: [
        { type: 'hls', url: 'https://vs-hls-pushb-uk-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_three_hd/mobile_wifi_main_sd_abr_v2.m3u8' },
        { type: 'hls', url: 'https://vs-hls-pushb-uk-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_three_hd/mobile_wifi_main_hd_abr_v2.m3u8' },
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/BBC-Three-HD/index.m3u8' }
      ] },
      { name: 'CBBC', detail: 'Kids · UK (Home test)', short: 'CBBC', epgId: 'CBBC.uk', preferNative: true, streams: [
        { type: 'hls', url: 'http://41.180.140.146:4202/bysid/6972' },
        { type: 'hls', url: 'https://vs-hls-pushb-uk-live.akamaized.net/x=4/i=urn:bbc:pips:service:cbbc_hd/mobile_wifi_main_hd_abr_v2.m3u8' },
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/CBBC-HD/index.m3u8' }
      ] },
      { name: 'More4', detail: 'Entertainment · UK (Home test)', short: 'M4', epgId: 'More4.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/28/index.m3u8' }
      ] },
      { name: '4seven', detail: 'Entertainment · UK (Home test)', short: '4S', epgId: '4seven.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/29/index.m3u8' }
      ] },
      { name: '5STAR', detail: 'Entertainment · UK (Home test)', short: '5*', epgId: '5Star.uk', preferNative: true, videoFit: 'fill', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/31/index.m3u8' },
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/5STAR/index.m3u8' },
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/5Star-HD/index.m3u8' }
      ] },
      { name: '5USA', detail: 'Entertainment · UK (Home test)', short: '5USA', epgId: '5USA.uk', preferNative: true, streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/32/index.m3u8' }
      ] },
      { name: '5Action', detail: 'Entertainment · UK (Home test)', short: '5Act', epgId: '5Action.uk', preferNative: true, videoFit: 'fill', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/54/index.m3u8' }
      ] },
      { name: 'U&Dave', detail: 'Entertainment · UK (Home test)', short: 'Dave', epgId: 'UAndDave.uk', streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/Dave-HD/index.m3u8' }
      ] },
      { name: 'U&Yesterday', detail: 'Documentary · UK (Home test)', short: 'Yest', epgId: 'UAndYesterday.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/44/index.m3u8' }
      ] },
      { name: 'U&Drama', detail: 'Entertainment · UK (Home test)', short: 'Drama', epgId: 'UAndDrama.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/61/index.m3u8' }
      ] },
      { name: 'Really', detail: 'Lifestyle · UK (Home test)', short: 'Really', epgId: 'Really.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/55/index.m3u8' }
      ] },
      { name: 'Challenge', detail: 'Entertainment · UK (Home test)', short: 'Chal', epgId: 'Challenge.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/56/index.m3u8' }
      ] },
      { name: 'GREAT! tv', detail: 'Entertainment · UK (Home test)', short: 'GRtv', epgId: 'GreatTV.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/60/index.m3u8' }
      ] },
      { name: 'TalkTV', detail: 'News · UK (Home test)', short: 'Talk', epgId: 'Talk.uk', streams: [
        { type: 'hls', url: 'https://488f4ce4.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/TEctZ2JfVGFsa19ITFM/playlist.m3u8' }
      ] },
      { name: 'Sky Arts', detail: 'Culture · UK (Home test)', short: 'Arts', epgId: 'SkyArts.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/20/index.m3u8' }
      ] },
      { name: 'DMAX', detail: 'Documentary · UK (Home test)', short: 'DMAX', epgId: 'DMAX.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/72/index.m3u8' }
      ] },
      { name: 'TLC', detail: 'Lifestyle · UK (Home test)', short: 'TLC', epgId: 'TLC.uk', streams: [
        { type: 'hls', url: 'http://94.130.33.171:8089/37/index.m3u8' }
      ] },
      { name: 'PBS America', detail: 'Documentary · UK (Home test)', short: 'PBS', epgId: 'PBSAmerica.uk', streams: [
        { type: 'hls', url: 'http://185.19.191.2:8090/PBS/index.m3u8' }
      ] },
      { name: 'CNBC UK', detail: 'Business news · UK', short: 'CNBC', epgId: 'CNBCEurope.uk', streams: [
        { type: 'hls', url: 'https://amg01079-nbcuuk-amg01079c2-samsung-gb-1258.playouts.now.amagi.tv/playlist.m3u8' }
      ] },
      { name: 'Comedy Central', detail: 'Comedy · UK', short: 'CC', preferNative: true, epgId: 'ComedyCentral.uk', streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/Comedy-Central-HD/index.m3u8' }
      ] },
      { name: 'MTV', detail: 'Music & entertainment · UK', short: 'MTV', epgId: 'MTV.uk', streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/MTV-Music/index.m3u8' }
      ] },
      { name: 'GREAT! movies', detail: 'Movies · UK', short: 'GMOV', epgId: 'GreatAction.uk', streams: [
        { type: 'hls', url: 'https://amg01753-narrativeentert-greatmovies-samsunguk-7z6eh.amagi.tv/playlist/amg01753-narrativeentert-greatmovies-samsunguk/playlist.m3u8' }
      ] },
      { name: 'GREAT! romance', detail: 'Romance movies · UK', short: 'GROM', epgId: 'GreatMystery.uk', streams: [
        { type: 'hls', url: 'https://amg01753-narrativeentert-greatchristmas-samsunguk-8atls.amagi.tv/playlist/amg01753-narrativeentert-greatchristmas-samsunguk/playlist.m3u8' }
      ] },
      { name: 'Horse & Country', detail: 'Equestrian & rural · UK', short: 'H&C', epgId: 'HorseandCountry.uk', streams: [
        { type: 'hls', url: 'https://hnc-free-viewlift.amagi.tv/HNC_AUSTRALIA.m3u8' }
      ] },
      // --- Documentaries ---
      { name: 'Discovery Channel', detail: 'Documentaries · UK', short: 'DISC', preferNative: true, epgId: 'DiscoveryChannel.uk', streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/Discovery-Channel/index.m3u8' },
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/Discovery-Science/index.m3u8' },
        { type: 'hls', url: 'http://23.237.104.27:8080/USA_DISCOVERY/index.m3u8' }
      ] },
      { name: 'Animal Planet', detail: 'Nature · UK', short: 'AP', epgId: 'AnimalPlanet.uk', streams: [
        { type: 'hls', url: 'http://85.237.89.70:9590/uk-s/Animal-Planet-HD/index.m3u8' }
      ] },
      { name: 'Autentic History', detail: 'History documentaries', short: 'AUTH', streams: [
        { type: 'hls', url: 'https://9e754fa707344ccca6d84955c8fcaf36.mediatailor.us-east-1.amazonaws.com/v1/master/44f73ba4d03e9607dcd9bebdcb8494d86964f1d8/RlaxxTV-eu_AutenticHistory/playlist.m3u8' }
      ] },
      { name: 'Autentic Travel', detail: 'Travel documentaries', short: 'AUTT', streams: [
        { type: 'hls', url: 'https://cb0c87cc605942ff9766a4e6744bbadc.mediatailor.us-east-1.amazonaws.com/v1/master/44f73ba4d03e9607dcd9bebdcb8494d86964f1d8/RlaxxTV-eu_AutenticTravel/playlist.m3u8' }
      ] },
      // --- Pluto TV ---
      { name: 'Pluto Movies', detail: 'Movies', short: 'PMOV', epgId: '561c5b0dada51f8004c4d855', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5ad8d3a31b95267e225e4e09.m3u8' }
      ] },
      { name: 'Pluto Cult Films', detail: 'Cult movies', short: 'PCUL', epgId: '5c665db3e6c01b72c4977bc2', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5c5c31f2f21b553c1f673fb0.m3u8' }
      ] },
      { name: 'Pluto Family Movies', detail: 'Family films', short: 'PFAM', epgId: '5db0ad56edc89300090d2ebb', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5dc3fc6b9133f500099c7d98.m3u8' }
      ] },
      { name: 'Pluto Fantasy & Horror', detail: 'Fantasy & horror', short: 'PHOR', epgId: '569546031a619b8f07ce6e25', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-685041d936c9361b1921c26c.m3u8' }
      ] },
      { name: 'Pluto Sitcoms', detail: 'Classic sitcoms', short: 'PSIT', epgId: '633354b63df9700007f6a1b7', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-633354b63df9700007f6a1b7.m3u8' },
        { type: 'hls', url: 'https://jmp2.uk/plu-5c2d64ffbdf11b71587184b8.m3u8' },
        { type: 'hls', url: 'https://jmp2.uk/plu-6132619f9ddaa50007e7dd86.m3u8' }
      ] },
      { name: 'Pluto Classic TV', detail: 'Classic series', short: 'PCLA', epgId: '5f15e32b297f96000768f928', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5d134a74ca91eedee1630faa.m3u8' }
      ] },
      { name: 'Pluto Sherlock', detail: 'Sherlock Holmes', short: 'PSHE', epgId: '5ce4475cd43850831ca91ce7', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5dc2c00abfed110009d97243.m3u8' }
      ] },
      { name: 'Pluto Crime', detail: 'Crime series', short: 'PCRI', epgId: '5f31fd1b4c510e00071c3103', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5d767790d0438aceb41d03ae.m3u8' }
      ] },
      { name: 'Pluto Investigation', detail: 'True investigation', short: 'PINV', epgId: '6000a5a9e767980007b497ca', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-63808dc806aa4700075f319a.m3u8' }
      ] },
      { name: 'Pluto True Crime', detail: 'American true crime', short: 'PTRU', epgId: '5812be1c249444e05d09cc50', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-692ebafce72f03e07e7df985.m3u8' }
      ] },
      { name: 'Pluto Sci-fi', detail: 'Sci-fi series', short: 'PSCI', epgId: '5b4fc274694c027be6ed3eea', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-619247c34a270700077c8415.m3u8' }
      ] },
      { name: 'Pluto Animation', detail: 'Animation', short: 'PANI', epgId: '60fb040d4795a6000762fe8f', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-612f761008a9e50007984ba0.m3u8' }
      ] },
      { name: 'Pluto Retro Toons', detail: 'Classic cartoons', short: 'PTOON', epgId: '60fb040d4795a6000762fe8f', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5c5c2b9d8002db3c3e0b1c6d.m3u8' }
      ] },
      { name: 'Pluto Conspiracy', detail: 'Conspiracy docs', short: 'PCON', epgId: '6887a8fd8e92b5e0a7244e88', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5d4ae94ef1a1bbb350ca41bb.m3u8' }
      ] },
      { name: 'Pluto Animals', detail: 'Nature', short: 'PANIM', epgId: '66df8a29b25d2b0008fc5fe0', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5ddf8ea0d000120009bcad83.m3u8' }
      ] },
      { name: 'Pluto Space', detail: 'Space & science', short: 'PSPC', epgId: '65c69bbfd77d450008c7ffee', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5dbc2f98777f2e0009934ae7.m3u8' }
      ] },
      { name: 'Pluto Food', detail: 'Food & cooking', short: 'PFOOD', epgId: '5877ac8cb791f4eb4a140d81', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5ddf930548ff9b00090d5686.m3u8' }
      ] },
      { name: 'Pluto PetrolHeads', detail: 'Cars & motors', short: 'PCAR', epgId: '5812b3a4249444e05d09cc46', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-65a7b0814a10d800085ff2df.m3u8' }
      ] },
    ] },

    'Thailand': { note: 'Local & national', list: [
      { name: 'Thai PBS', detail: 'Public service · News & documentary', short: 'TP', epgId: 'ThaiPBS.th', streams: [
        { type: 'hls', url: 'https://thaipbs-live.cdn.byteark.com/live/playlist.m3u8' },
        { type: 'youtube', channel: 'UC5TOFhyb_LxL2VG_Zenhpzw' } ] },
      { name: 'MCOT HD', detail: 'News & entertainment', short: 'MC', epgId: 'MCOT HD.th', streams: [
        { type: 'hls', url: 'https://mcothd-streaming-edge-cdn.mcot.net/tencentmcot/smil:tencentmcot.smil/playlist.m3u8' } ] },
      { name: 'TNN 16', detail: '24-hour news', short: 'TNN', epgId: 'TNN.th', streams: [{ type: 'youtube', channel: 'UCN-5TkXd9PVabsRecrMSfWg' }] },
      { name: 'Channel 5', detail: 'News & general', short: '5', epgId: 'CH5 HD.th', streams: [
        { type: 'hls', url: 'https://nodelive.thaitv5hd.com/hls/tv5hdlive-for-thaitv5hdcom/master.m3u8' } ] },
      { name: 'Channel 7', detail: 'Drama & entertainment', short: '7', epgId: '7HD.th', streams: [
        { type: 'hls', url: 'https://live-cdn.ch7.com/out/v1/eafeb02c55b64a15b278b1e66c7fc776/playlist_10.m3u8' } ] },
      { name: 'Top News', detail: '24-hour news', short: 'TOP', epgId: 'TNN24.th', streams: [
        { type: 'hls', url: 'https://live.topnews.co.th/hls/topnews_a_720.m3u8' } ] },
      { name: 'Thai Parliament TV', detail: 'Parliament live', short: 'TPC', epgId: 'Parliament.th', streams: [
        { type: 'hls', url: 'https://tv-live.tpchannel.org/live/tv.m3u8' } ] } ] },

    'News': { note: 'World news', list: [
      { name: 'BBC News', detail: 'International news · UK', short: 'BBC', epgId: 'BBCNews.uk', streams: [
        { type: 'hls', url: 'https://vs-hls-push-ww-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_news_channel_hd/mobile_wifi_main_hd_abr_v2.m3u8' },
        { type: 'hls', url: 'https://vs-hls-push-ww-live.akamaized.net/x=4/i=urn:bbc:pips:service:bbc_news_channel_hd/mobile_wifi_main_sd_abr_v2.m3u8' }
      ] },
      { name: 'Al Jazeera English', detail: 'International news · Qatar', short: 'AJ', epgId: 'AlJazeeraEnglish.qa', streams: [
        { type: 'hls', url: 'https://live-hls-apps-aje-fa.getaj.net/AJE/index.m3u8' },
        { type: 'hls', url: 'https://live-hls-apps-aje-v3-fa.getaj.net/AJE/index.m3u8' },
        { type: 'youtube', channel: 'UCNye-wNBqNL5ZzHSJj3l8Bg' }
      ] },
      { name: 'France 24 English', detail: 'International news · France', short: 'F24', epgId: 'France24English.fr', streams: [
        { type: 'hls', url: 'https://france24.lls.pbs.org/index.m3u8' },
        { type: 'youtube', channel: 'UCQfwfsi5VrQ8yKZ-UWmAEFg' }
      ] },
      { name: 'DW News', detail: 'International news · Germany', short: 'DW', epgId: 'GB1300001RX', streams: [
        { type: 'hls', url: 'https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/master.m3u8' },
        { type: 'youtube', channel: 'UCknLrEdhRCp1aegoMqRaCZg' }
      ] },
      { name: 'Euronews English', detail: 'European news', short: 'EN', epgId: 'EuronewsEnglish.fr', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-61de96114757070008d33cae.m3u8' }
      ] },
      { name: 'ABC News Live', detail: 'US news', short: 'ABC', epgId: 'USBC39000171G', streams: [
        { type: 'hls', url: 'https://abcnews-livestreams.akamaized.net/out/v1/42a9b78d0a1f4b6599bbdfb1ae512bc4/abcn-live-01-cmaf-manifest/abcn-live-01-index.m3u8' }
      ] },
      { name: 'ABC News Australia', detail: 'Australian news', short: 'ABCA', streams: [
        { type: 'hls', url: 'https://abc-news-dmd-streams-1.akamaized.net/out/v1/701126012d044971b3fa89406a440133/index.m3u8' }
      ] },
      { name: 'CBS News 24/7', detail: 'US news', short: 'CBS', epgId: 'USBA370000104', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-6350fdd266e9ea0007bedec5.m3u8' }
      ] },
      { name: 'CGTN', detail: 'Chinese international news', short: 'CGTN', streams: [
        { type: 'hls', url: 'https://amg00405-rakutentv-cgtn-rakuten-i9tar.amagi.tv/master.m3u8' }
      ] },
      { name: 'Al Arabiya English', detail: 'Middle East news', short: 'AA', streams: [
        { type: 'hls', url: 'https://live.alarabiya.net/alarabiapublish/english/playlist_dvr.m3u8' }
      ] },
      { name: 'Bloomberg TV Asia', detail: 'Business news', short: 'BBG', epgId: 'BloombergTVEurope.uk', streams: [
        { type: 'hls', url: 'https://bloomberg.com/media-manifest/streams/asia.m3u8' }
      ] }
    ] },

    'Entertainment': { note: 'Series, comedy & variety', list: [
      { name: 'Pluto Sitcoms', detail: 'Classic sitcoms', short: 'PSIT', epgId: '633354b63df9700007f6a1b7', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-633354b63df9700007f6a1b7.m3u8' },
        { type: 'hls', url: 'https://jmp2.uk/plu-5c2d64ffbdf11b71587184b8.m3u8' },
        { type: 'hls', url: 'https://jmp2.uk/plu-6132619f9ddaa50007e7dd86.m3u8' }
      ] },
      { name: 'Pluto Classic TV', detail: 'Classic series', short: 'PCLA', epgId: '5f15e32b297f96000768f928', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5d134a74ca91eedee1630faa.m3u8' }
      ] },
      { name: 'Pluto Sherlock', detail: 'Sherlock Holmes', short: 'PSHE', epgId: '5ce4475cd43850831ca91ce7', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5dc2c00abfed110009d97243.m3u8' }
      ] },
      { name: 'Pluto Crime', detail: 'Crime series', short: 'PCRI', epgId: '5f31fd1b4c510e00071c3103', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5d767790d0438aceb41d03ae.m3u8' }
      ] },
      { name: 'Pluto Investigation', detail: 'True investigation', short: 'PINV', epgId: '6000a5a9e767980007b497ca', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-63808dc806aa4700075f319a.m3u8' }
      ] },
      { name: 'Pluto Sci-fi', detail: 'Sci-fi series', short: 'PSCI', epgId: '5b4fc274694c027be6ed3eea', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-619247c34a270700077c8415.m3u8' }
      ] },
      { name: 'Pluto Animation', detail: 'Animation', short: 'PANI', epgId: '60fb040d4795a6000762fe8f', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-612f761008a9e50007984ba0.m3u8' }
      ] },
      { name: 'Pluto Retro Toons', detail: 'Classic cartoons', short: 'PTOON', epgId: '60fb040d4795a6000762fe8f', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5c5c2b9d8002db3c3e0b1c6d.m3u8' }
      ] }
    ] },

    'Lifestyle': { note: 'Travel, food, nature & culture', list: [
      { name: 'Autentic Travel', detail: 'Travel documentaries', short: 'AUTT', streams: [
        { type: 'hls', url: 'https://cb0c87cc605942ff9766a4e6744bbadc.mediatailor.us-east-1.amazonaws.com/v1/master/44f73ba4d03e9607dcd9bebdcb8494d86964f1d8/RlaxxTV-eu_AutenticTravel/playlist.m3u8' }
      ] },
      { name: 'Autentic History', detail: 'History documentaries', short: 'AUTH', streams: [
        { type: 'hls', url: 'https://9e754fa707344ccca6d84955c8fcaf36.mediatailor.us-east-1.amazonaws.com/v1/master/44f73ba4d03e9607dcd9bebdcb8494d86964f1d8/RlaxxTV-eu_AutenticHistory/playlist.m3u8' }
      ] },
      { name: 'Horse & Country', detail: 'Equestrian & rural', short: 'H&C', epgId: 'HorseandCountry.uk', streams: [
        { type: 'hls', url: 'https://hnc-free-viewlift.amagi.tv/HNC_AUSTRALIA.m3u8' }
      ] },
      { name: 'Pluto Food', detail: 'Food & cooking', short: 'PFOOD', epgId: '5877ac8cb791f4eb4a140d81', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5ddf930548ff9b00090d5686.m3u8' }
      ] },
      { name: 'Pluto Animals', detail: 'Nature', short: 'PANIM', epgId: '66df8a29b25d2b0008fc5fe0', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5ddf8ea0d000120009bcad83.m3u8' }
      ] },
      { name: 'Pluto Britain at War', detail: 'History', short: 'PWAR', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-625e8cb585ef320007806caf.m3u8' }
      ] },
      { name: 'Pluto Space', detail: 'Space & science', short: 'PSPC', epgId: '65c69bbfd77d450008c7ffee', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5dbc2f98777f2e0009934ae7.m3u8' }
      ] },
      { name: 'NHK World', detail: 'Japan · culture & news', short: 'NHK', epgId: 'NHKWorldJapan.jp', streams: [
        { type: 'hls', url: 'https://media-tyo.hls.nhkworld.jp/hls/wp/live/master.m3u8' },
        { type: 'youtube', channel: 'UCSPEjw8F2nQDtmUKPFNF7_A' }
      ] },
      { name: 'CGTN Documentary', detail: 'Documentaries · China', short: 'CGD', streams: [
        { type: 'hls', url: 'https://amg00405-rakutentv-cgtndocumentary-rakuten-0ql8j.amagi.tv/master.m3u8' }
      ] }
    ] },

    'Movies': { note: 'Films & cinema', list: [
      { name: 'GREAT! movies', detail: 'Movies', short: 'GMOV', epgId: 'GreatAction.uk', streams: [
        { type: 'hls', url: 'https://amg01753-narrativeentert-greatmovies-samsunguk-7z6eh.amagi.tv/playlist/amg01753-narrativeentert-greatmovies-samsunguk/playlist.m3u8' }
      ] },
      { name: 'GREAT! romance', detail: 'Romance movies', short: 'GROM', epgId: 'GreatMystery.uk', streams: [
        { type: 'hls', url: 'https://amg01753-narrativeentert-greatchristmas-samsunguk-8atls.amagi.tv/playlist/amg01753-narrativeentert-greatchristmas-samsunguk/playlist.m3u8' }
      ] },
      { name: 'Pluto Movies', detail: 'Movies', short: 'PMOV', epgId: '561c5b0dada51f8004c4d855', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5ad8d3a31b95267e225e4e09.m3u8' }
      ] },
      { name: 'Pluto Cult Films', detail: 'Cult movies', short: 'PCUL', epgId: '5c665db3e6c01b72c4977bc2', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5c5c31f2f21b553c1f673fb0.m3u8' }
      ] },
      { name: 'Pluto Family Movies', detail: 'Family films', short: 'PFAM', epgId: '5db0ad56edc89300090d2ebb', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-5dc3fc6b9133f500099c7d98.m3u8' }
      ] },
      { name: 'Pluto Fantasy & Horror', detail: 'Fantasy & horror', short: 'PHOR', epgId: '569546031a619b8f07ce6e25', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-685041d936c9361b1921c26c.m3u8' }
      ] },
      { name: 'Pluto Alien Invasion', detail: 'Sci-fi movies', short: 'PALI', streams: [
        { type: 'hls', url: 'https://jmp2.uk/plu-6462190b7cb4b1000862dd60.m3u8' }
      ] }
    ] },

    'Music': { note: 'Music channels', list: [
      { name: 'Clubbing TV', detail: 'Electronic & club', short: 'CLUB', streams: [
        { type: 'hls', url: 'https://a-cdn.klowdtv.com/live3/clubbingtv_720p/playlist.m3u8' }
      ] }
    ] },},

  // photo: the card picture, a free Unsplash photo downloaded by .github/workflows/fetch-photos.yml.
  // Villa playlists, played on the page from the villa's own tracks (no Spotify, 03-Dec-2026).
  // "folder" is the playlist's folder in the private Supabase bucket villa-music; the tv-music
  // edge function in etienne-deploy lists it and returns signed links. A folder with no tracks
  // shows "Coming soon". Add tracks in Supabase: Storage > villa-music > folder > Upload files.
  music: [
    { name: 'Morning', eyebrow: 'Slow mornings', description: 'Gentle acoustic sounds to ease into the day.', folder: 'morning', photo: 'img/music-morning.jpg' },
    { name: 'Poolside', eyebrow: 'Balearic & downtempo', description: 'Unhurried rhythms for long afternoons by the water.', folder: 'poolside', photo: 'img/music-poolside.jpg' },
    { name: 'Sunset', eyebrow: 'Golden hour', description: 'Soulful selections as the light softens over Samui.', folder: 'sunset', photo: 'img/music-sunset.jpg' },
    { name: 'After Dark', eyebrow: 'Lounge & jazz', description: 'A restrained late-evening soundtrack.', folder: 'after-dark', photo: 'img/music-afterdark.jpg' }
  ],

  // Dining & Experiences. The items, prices and stock come live from the Menu Manager in ops.theetienne.com
  // (menu_items, active rows only). Out-of-stock items stay listed, dimmed and marked Unavailable, as on the phone.
  // "sections" must match menuSections() in etienne-deploy index.html. The Cellar also lists the mini bar's
  // soft drinks that are ticked "show in Cellar".
  // Shown under every menu. The same wording as the phone menus at order.theetienne.com.
  menuTaxNote: 'All prices are in Thai Baht (฿) and are subject to 10% service charge and 7% VAT',

  // Experience cards use the item's own photo from the Menu Manager (image_url). Until one is added, each card
  // takes a stock photo from this list: first one whose "match" words appear in the experience's name, then
  // an unused one from its section, so no two cards share a photo. The files are in web/img, served from
  // GitHub Pages with the rest of the page. Free Unsplash photos (unsplash.com/license), downloaded by
  // .github/workflows/fetch-photos.yml.
  experiencePhotos: [
    { file: 'img/exp-chef.jpg',      section: 'dining',    match: 'chef|dinner' },          // candlelit table, Benjamin Brunner
    { file: 'img/exp-cooking.jpg',   section: 'dining',    match: 'cooking|class|thai' },   // Thai curry, Phuket
    { file: 'img/exp-picnic.jpg',    section: 'dining',    match: 'picnic|beach' },         // chairs on the sand, Gabrielle Maurer
    { file: 'img/exp-massage.jpg',   section: 'wellness',  match: 'massage|spa|stone' },    // hot-stone massage
    { file: 'img/exp-sunset.jpg',    section: 'water',     match: 'sunset|boat|charter' },  // sea at sunset, Koh Yao Yai
    { file: 'img/exp-island.jpg',    section: 'water',     match: 'island|tour|sightseeing' }, // aerial beach, Jim Thirion
    { file: 'img/exp-transfers.jpg', section: 'transfers', match: 'transfer|airport|car' }  // Mercedes interior
  ],

  dining: [
    { key: 'minibar', name: 'Mini Bar', eyebrow: 'In your room', url: 'https://order.theetienne.com/minibar', qrLabel: '',
      description: 'Refreshments in your room, replenished daily for your comfort.',
      sections: [['softs', 'Drinks'], ['snacks', 'Snacks']] },
    { key: 'wine', name: 'The Cellar', eyebrow: 'Wines, spirits & beer', url: 'https://order.theetienne.com/thecellar', qrLabel: 'Scan to order',
      description: 'A curated selection of wines, spirits and beers, with mixers.',
      sections: [['wine', 'Wine'], ['spirits', 'Spirits'], ['aperitif', 'Aperitifs'], ['beer', 'Beer'], ['softs', 'Soft Drinks & Mixers']] },
    { key: 'experiences', name: 'Experiences', eyebrow: 'Discover Koh Samui', url: 'https://order.theetienne.com/experiences', qrLabel: 'Scan to reserve',
      description: 'Private dining, wellness and days on the water, arranged for you.',
      sections: [['dining', 'Dining'], ['wellness', 'Wellness'], ['water', 'On the Water'], ['transfers', 'Transfers']] }
  ],

  // The Villa Guide, shown as text on the TV. Copied from the Guest Guide at order.theetienne.com/guide
  // (_guideBody in etienne-deploy index.html); keep the two in step. {phone} shows villaPhone.
  // Block types: p (paragraph), sub (small heading), ul (list), pairs (label and value rows), sign (sign-off).
  guide: [
    {"name": "Welcome", "title": "Welcome to The Étienne", "blocks": [["p", "Welcome to your private residence in Koh Samui."], ["p", "The Étienne was conceived as both a sanctuary and a setting for exceptional living - a place to slow down, reconnect, and experience the island in complete privacy, while also providing an elegant backdrop for entertaining, intimate dinners, and memorable occasions. Whether enjoying a quiet morning overlooking the island or hosting an evening of dining and celebration, the residence adapts effortlessly to each moment."], ["p", "Designed as an architectural statement and a deeply personal retreat, the Residence balances openness and intimacy. Expansive glass invites the outside in, while natural stone and marble create a quiet sense of permanence and calm."], ["p", "During your stay, The Étienne is entirely yours."], ["p", "This guide has been thoughtfully prepared to help you navigate the residence, its features, and the services available."], ["p", "Your Villa Team is always at hand, providing service with intention and discretion - present when needed, and unobtrusive when not - ensuring your complete comfort, freedom, and privacy. For assistance at any time, please contact Concierge via WhatsApp at: {phone}"], ["p", "Should you require anything at all, your Villa Team remains quietly at your service."], ["sign", "Welcome home,"]]},
    {"name": "Our Philosophy", "title": "Our Philosophy", "blocks": [["p", "The Étienne is founded on a simple belief: that true luxury lies in space, privacy, and thoughtful design."], ["p", "Rather than imposing itself, the residence is designed to support the rhythms of its guests - whether that means slow mornings with coffee and light, afternoons by the pool, movement and wellness, or evenings of dining and gathering."], ["p", "Service is provided with care and discretion. Experiences are curated around you."], ["p", "Everything exists to allow you to live beautifully and effortlessly."]]},
    {"name": "Design Story", "title": "Design Story", "blocks": [["p", "The Étienne is defined by clarity, materiality, and light."], ["p", "Marble plays a central role throughout the residence - grounding the architecture while reflecting the changing tones of the day."], ["p", "Floor-to-ceiling glass dissolves the boundary between interior and landscape, allowing Koh Samui’s natural beauty to become part of the living experience."], ["p", "Open volumes create flow between spaces, allowing moments of solitude and connection to coexist."], ["p", "The result is a residence that feels both monumental and deeply personal - a calm sanctuary and an inspiring place to gather."]]},
    {"name": "Arrival & Departure", "title": "Arrival & Departure", "blocks": [["pairs", [["Check-in", "From 15:00"], ["Check-out", "By 11:00"]]], ["p", "Where possible, early arrival or late departure may be arranged. Our team will always do their best to accommodate your journey."], ["p", "You will be personally welcomed by your Villa Manager, who will introduce the residence and remain available throughout your stay."]]},
    {"name": "Villa Team & Concierge", "title": "Your Villa Team & Concierge", "blocks": [["p", "Your stay is supported by:"], ["ul", ["Villa Manager", "Housekeeping team", "Garden and maintenance team", "Dedicated concierge (via private WhatsApp group)"]], ["p", "Your concierge is available to assist with every aspect of your stay, including:"], ["ul", ["Private chefs and dining", "Wellness treatments", "Restaurant reservations", "Transport and drivers", "Boat charters and island exploration", "Special occasions and celebrations", "Refrigerator stocking", "Bar service and special wine requests"]], ["p", "Simply message Concierge at any time for assistance via WhatsApp at {phone}"]]},
    {"name": "The Residence", "title": "The Residence at a Glance", "blocks": [["pairs", [["Bedrooms", "Five private bedroom suites"], ["Guests", "Up to ten guests"], ["Swimming Pool", "Private saltwater infinity pool"], ["Movement Studio", "Fully equipped private gym"], ["Treatment Suite", "Dedicated private wellness treatment room"], ["Pilates Pavilion", "Open-air pavilion for yoga, Pilates, and stretch practice"], ["The C-D Room", "Lower-level listening room with sunken conversation pit, DJ booth and adjoining cellar"], ["The Cellar", "Private wine and spirits cellar within The C-D Room. Please refer to the in-room dining menu on your television for the full selection."], ["Entertainment", "Architectural audio throughout, and Apple TV in bedrooms and living areas"], ["Concierge", "Dedicated private concierge service"]]]]},
    {"name": "Living at The Étienne", "title": "Living at The Étienne", "blocks": [["p", "The residence has been designed for intuitive, effortless living."], ["sub", "Lighting"], ["p", "Lighting scenes can be adjusted using the wall panels located throughout the Residence, allowing you to create the perfect atmosphere - from bright mornings to relaxed evenings."], ["sub", "Climate"], ["p", "Each room features individually controlled air conditioning, thoughtfully preset to balance comfort and environmental responsibility. Fans are also available for natural airflow."], ["sub", "Entertainment"], ["p", "Apple TV is provided in all bedrooms and the main living room. This allows you to enjoy:"], ["ul", ["Streaming apps (using your personal accounts)", "International television", "Screen mirroring from your phone, tablet, or laptop"]], ["p", "The Apple remote also controls the television power and volume."], ["sub", "Music"], ["p", "Integrated speakers are located throughout the Residence, including:"], ["ul", ["Living areas", "Pool and outdoor areas", "Movement Studio", "The C-D Room"]], ["p", "Music can be played wirelessly from your personal device."], ["sub", "Wi-Fi"], ["p", "High-speed Wi-Fi is available throughout the entire property."], ["sub", "Swimming Pool"], ["p", "The swimming pool is available for your enjoyment at any time. Designed as a saltwater pool, it provides a gentler and more natural swimming experience while reducing chemical use."], ["p", "For your privacy and independence, the pool is not staffed and is enjoyed at your own discretion."]]},
    {"name": "Entertaining", "title": "Entertaining at The Étienne", "blocks": [["p", "A residence designed for gathering."], ["p", "The Étienne has been conceived not only as a place of retreat, but as a setting for shared experiences, from relaxed afternoons with friends to elegant evening occasions."], ["p", "Multiple indoor and outdoor living areas provide a natural flow for entertaining, centred around the main living spaces, dining areas, pool terrace, and the private entertainment space - The C-D Room. Each may be enjoyed independently or together, allowing the residence to adapt effortlessly to the tone of your gathering."], ["p", "Private chefs, bartenders, DJs, and additional service staff may be arranged through Concierge with advance notice. Whether planning a casual poolside lunch, sunset cocktails, or a fully hosted dinner, our team will assist in coordinating every detail."], ["p", "Located on the lower floor, The C-D Room is home to the residence’s private wine and spirits cellar, where music, atmosphere, and a curated drinks selection come together within a single, dedicated setting."], ["p", "Your Villa Team remains discreetly available to assist with planning and arrangements, ensuring every occasion is thoughtfully prepared in advance."], ["sub", "The C-D Room"], ["p", "A dedicated space for immersive listening."], ["p", "Located on the lower level, The C-D Room is an intimate setting designed for music, atmosphere, and late-evening gatherings."], ["p", "Centred around a sunken conversation pit, the space invites guests to settle in and experience sound in a more personal way, with a custom audio system and integrated amplifier supporting professional DJ and audio performance."], ["p", "A dedicated DJ booth is positioned within the room. DJs may be arranged in advance through Concierge. An adjoining bar serves the space. Selections from The Cellar may be ordered through the in-room dining menu on your television, and full bar service may be arranged in advance through Concierge."]]},
    {"name": "Coffee Rituals", "title": "Coffee Rituals", "blocks": [["p", "Coffee at The Étienne is designed as a daily ritual."], ["p", "Each bedroom features a Nespresso machine with biodegradable capsules from CafeCaps, using sustainably sourced Thai coffee."], ["p", "The main kitchen features a bean-to-cup coffee machine using locally sourced beans, allowing you to enjoy espresso, latte, and other coffee styles."], ["p", "A curated selection of ethically sourced Thai teas from Araksa Tea Garden is also provided throughout the Residence."]]},
    {"name": "Dining", "title": "Curated Dining Experiences", "blocks": [["p", "Dining at The Étienne is designed around flexibility and personal preference."], ["p", "Our concierge can arrange private chefs offering:"], ["ul", ["Thai cuisine", "Western cuisine", "Italian dining", "Barbecue experiences"]], ["p", "Meals may be enjoyed:"], ["ul", ["At the main dining table", "Poolside", "Within the living spaces"]], ["p", "Menus and pricing are available upon request. Refrigerator stocking can also be arranged prior to arrival or during your stay."], ["p", "For assistance, simply message Concierge."]]},
    {"name": "The Cellar", "title": "The Cellar", "blocks": [["p", "The residence features a private wine and spirits cellar, located within The C-D Room, curated to complement both intimate evenings and celebratory gatherings."], ["p", "You are invited to explore The Cellar through the in-room dining menu on your television. Orders may be placed daily between 11:00 and 20:00 by scanning the QR code shown on the menu."], ["p", "The collection is secured to ensure proper storage and presentation. For bar service, a bottle not on the list, or anything outside these hours, please message Concierge."], ["p", "Kindly note that wines and spirits are not included as part of the residence stay and are charged at the time of ordering."]]},
    {"name": "Wellness & Movement", "title": "Wellness & Movement", "blocks": [["p", "Wellness is an integral part of life at The Étienne."], ["sub", "The Movement Studio"], ["p", "Your private gym includes:"], ["ul", ["Free weights", "Resistance machines", "Treadmill", "Exercise bike", "Strength equipment", "Yoga and stretch mats"]], ["p", "Available exclusively for you throughout your stay."], ["sub", "The Treatment Suite"], ["p", "The Treatment Suite offers a calm, private environment for:"], ["ul", ["Massage", "Reiki", "Meditation", "Spa treatments"]], ["p", "Therapists may be arranged via concierge."], ["sub", "Pilates Pavilion"], ["p", "The open-air Pilates Pavilion provides a beautiful setting for:"], ["ul", ["Yoga", "Pilates", "Stretching", "Breathwork"]], ["p", "Available at any time. Private instructors can be arranged via concierge."]]},
    {"name": "Housekeeping & Laundry", "title": "Housekeeping & Laundry", "blocks": [["p", "Daily housekeeping ensures the residence remains welcoming and effortless to enjoy. Laundry service is available upon request."], ["p", "As part of our sustainability programme, linens are refreshed every three days, with additional changes always available upon request."]]},
    {"name": "Sustainability", "title": "Sustainability at The Étienne", "blocks": [["p", "Care for the environment is central to the philosophy of The Étienne. We are committed to reducing our environmental impact while maintaining the comfort and standards of a luxury private residence."], ["p", "Our sustainability initiatives include:"], ["ul", ["Solar energy supporting a portion of the residence’s power requirements", "Air-conditioning preset to 24°C to help reduce energy consumption (guests are welcome to adjust for personal comfort)", "Water sourced from our dedicated underground natural source and filtered onsite", "Saltwater swimming pool to significantly reduce the need for chemical treatments", "Filtered drinking water provided throughout the residence, eliminating single-use plastic bottles", "Bathroom amenities in refillable dispensers to reduce packaging waste", "Dry bathroom amenities that are plastic-free, recyclable, and FSC-certified", "Recycling programme implemented throughout the residence", "Used coffee grounds recycled as natural plant fertiliser and within our mosquito-repellent programme", "Linen reuse programme to reduce water and energy consumption", "Compostable TÜV-certified coffee capsules, locally sourced via CafeCaps", "Sustainably sourced tea from Araksa Tea Garden, supporting Thai farmers"]], ["p", "Through these initiatives, we aim to ensure that comfort and environmental responsibility exist together in harmony."]]},
    {"name": "Residence Guidelines", "title": "Residence Guidelines", "blocks": [["p", "The Étienne is a private residence, and we invite guests to enjoy it with the same care and consideration as their own home."], ["p", "Smoking may be enjoyed in the outdoor areas and terraces."], ["p", "Visitors are welcome with advance notice, allowing the Villa Team to prepare for their arrival."], ["p", "To preserve the comfort, cleanliness, and tranquillity of the residence, pets are not permitted at The Étienne. We kindly ask that guests do not bring animals onto the property, including visiting pets. Should you require assistance with local pet-care or alternative arrangements, Concierge will be happy to advise where possible."], ["p", "Events and celebrations may be arranged with prior approval through Concierge."], ["p", "The swimming pool is enjoyed at your own discretion. For comfort and safety, we kindly ask that glassware remains within the indoor living and dining areas."], ["p", "To preserve the tranquil setting, we kindly ask that noise levels remain considerate, particularly in the evening."], ["p", "DJs, bartenders, and other service providers may be arranged through Concierge. Your Villa Team remains discreetly available to assist at any time."]]},
    {"name": "Safety & Security", "title": "Safety & Security", "blocks": [["p", "Your safety and peace of mind are of the utmost importance to us. The Étienne has been designed and operated with careful attention to guest safety while maintaining the relaxed atmosphere of a private residence."], ["p", "The residence features:"], ["ul", ["Smart lock entry for secure and convenient access", "Secure access throughout the property", "Smoke detectors, carbon monoxide detectors, and fire extinguishers in key areas", "First aid kits available within the residence", "In-room safes in each bedroom for passports, jewellery, and other valuables"]], ["p", "For any assistance during your stay, your Villa Team is available at all times and will be happy to assist."], ["sub", "Emergency Contacts"], ["p", "If you require urgent assistance, please contact the Villa Team or the following emergency services:"], ["pairs", [["Villa Manager / Concierge", "{phone}"], ["Tourist Police (English)", "1155"], ["Police", "191"], ["Ambulance / Medical", "1669"], ["Fire", "199"]]], ["sub", "Pool Safety"], ["p", "The swimming pool is not supervised. Children should always be supervised by an adult when using or near the pool. The pool terrace may become slippery when wet."], ["sub", "Outdoor Areas & Environment"], ["p", "As The Étienne is located within a tropical environment, paths and terraces may occasionally become wet. Small wildlife such as geckos, birds, and insects are a natural part of the ecosystem, and the property is regularly maintained to ensure guest comfort."], ["p", "In any urgent situation, please contact the Villa Manager immediately so we can coordinate assistance."]]},
    {"name": "Island Recommendations", "title": "Island Recommendations", "blocks": [["p", "Koh Samui offers extraordinary experiences. Our concierge is delighted to recommend and arrange:"], ["sub", "Beaches"], ["ul", ["Choeng Mon Beach", "Maenam Beach", "Coral Cove"]], ["sub", "Beach Clubs"], ["ul", ["Nikki Beach", "SALA Beach Club", "Seen Beach Club"]], ["sub", "Dining"], ["p", "A curated list of recommended restaurants will be provided separately and may be arranged through concierge."], ["sub", "Experiences"], ["ul", ["Private boat charters", "Island tours", "Wellness sessions", "Cultural experiences"]], ["p", "Each experience is tailored to your preferences."]]},
    {"name": "Transport", "title": "Transport", "blocks": [["p", "Due to the Residence’s elevated hillside location, a 4 x 4 vehicle is recommended for comfort and ease."], ["p", "Our concierge can arrange:"], ["ul", ["Private drivers", "Car rental", "Airport transfers"]]]},
    {"name": "A Final Note", "title": "A Final Note", "blocks": [["p", "The Étienne was created as more than a villa."], ["p", "It is a place to live, to gather, to restore, and to experience Koh Samui in your own way."], ["p", "We hope your time here becomes part of your story."], ["p", "Should you need anything at all, your Villa Team remains quietly at your service."]]}
  ]
};
