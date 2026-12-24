(function(){
  'use strict';
  if(window.dogBookingTrackingReady)return;
  window.dogBookingTrackingReady=true;
  document.addEventListener('click',function(event){
    var link=event.target.closest&&event.target.closest('a[href]');
    if(!link)return;
    var url;
    try{url=new URL(link.href);}catch(e){return;}
    var jalanMaterials=['2TN3WM E0A98Y 14CS 64JTE','2TN3WM E0A98Y 14CS BW8O2'];
    var material=url.searchParams.get('a8mat');
    var partner;
    if(url.hostname==='px.a8.net'&&jalanMaterials.indexOf(material)!==-1)partner='jalan';
    else if(url.hostname==='rpx.a8.net'&&material==='2TIH2R 9YF21E 2HOM BW8O1'&&url.searchParams.get('rakuten')==='y')partner='rakuten_travel';
    else return;
    var metrics=window.DogMetrics;
    if(metrics&&typeof metrics.getState==='function'){
      var state=metrics.getState();
      if(state.mode!=='live'||state.consent!=='yes'||state.ownerExcluded)return;
    }
    var wrapper=link.closest&&link.closest('[data-booking-placement]');
    if(typeof window.gtag==='function')window.gtag('event','affiliate_click',{
      affiliate_partner:partner,
      placement:link.dataset.bookingPlacement||link.dataset.place||(wrapper&&wrapper.dataset.bookingPlacement)||'existing-link',
      page_path:window.location.pathname,
      link_url:link.href,
      transport_type:'beacon'
    });
  });
})();
