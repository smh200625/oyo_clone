export const citiesGeo = {
  Pune:[73.8567,18.5204], Mumbai:[72.8777,19.076], Nashik:[73.7898,19.9975],
  Bengaluru:[77.5946,12.9716], Delhi:[77.209,28.6139], Goa:[73.8278,15.4909],
  Jaipur:[75.7873,26.9124], Hyderabad:[78.4867,17.385], Chennai:[80.2707,13.0827], Kolkata:[88.3639,22.5726],
};
export const radii=[1,5,10,25,50];
export function point(coords){
  if(!Array.isArray(coords)||coords.length!==2||!coords.every(Number.isFinite)||Math.abs(coords[0])>180||Math.abs(coords[1])>90)throw new Error("Invalid longitude or latitude.");
  return {type:"Point",coordinates:coords};
}
export function distanceKm(a,b){
  point(a);point(b);
  const rad=Math.PI/180;
  const h=Math.sin((b[1]-a[1])*rad/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[0]-a[0])*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)));
}
export function geoFilter(input){
  const near=point(input.origin);
  if(!radii.includes(input.radius))throw new Error("Choose a supported radius.");
  const query={};
  if(input.bounds){
    if(!Array.isArray(input.bounds)||input.bounds.length!==4)throw new Error("Invalid bounds.");
    const [west,south,east,north]=input.bounds;
    point([west,south]);point([east,north]);
    if(west>=east||south>=north||east-west>180)throw new Error("Zoom in to search this area.");
    query.location={$geoWithin:{$geometry:{type:"Polygon",coordinates:[[[west,south],[east,south],[east,north],[west,north],[west,south]]]}}};
  }
  return {near,maxDistance:input.radius*1000,query};
}
