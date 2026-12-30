/* Site config — edit these values. */
window.CINEFREE = {
  siteName: "BreeFlix",
  tmdbApiKey: "c754270b4ad1ab752f7db6d7fd7933ad",        // optional: get a free key at themoviedb.org -> settings -> API
  // Player sources (in order). %s is replaced by the imdb/tmdb id.
  // Add or remove servers freely; "serverBar" in watch.js shows them to users.
  players: [
    { name: "VidSrc",  url: "https://vidsrc.to/embed/movie/%s" },
    { name: "VidSrc TV", url: "https://vidsrc.to/embed/tv/%s" },
    { name: "2Embed",  url: "https://www.2embed.cc/embed/%s" },
    { name: "AutoEmbed", url: "https://player.autoembed.cc/embed/movie/%s" }
  ],
  adsEnabled: true,
  // PayPal payment link for Premium (set your own, e.g. https://www.paypal.com/paypalme/flixwave/5USD)
  paypalLink: ""
};