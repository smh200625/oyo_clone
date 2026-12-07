"use client";
import {useEffect,useRef,useState} from "react";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

const emptyHotels=[];
export default function GeoMap({origin,hotels=emptyHotels,onArea,onPick,editable=false,selected,onSelect}){
 const host=useRef(null), instance=useRef(null), handlers=useRef({});
 const [ready,setReady]=useState(false),[error,setError]=useState("");
 useEffect(()=>{handlers.current={onArea,onPick,onSelect};},[onArea,onPick,onSelect]);
 useEffect(()=>{
   let gone=false;
   Promise.all([import("leaflet"),import("leaflet.markercluster")]).then(([module,{MarkerClusterGroup}])=>{
     if(gone)return;
     const L=module.default||module;
     const map=L.map(host.current,{maxZoom:19,minZoom:2,scrollWheelZoom:false}).setView([20,78],5);
     L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
     const group=new MarkerClusterGroup({maxClusterRadius:45,showCoverageOnHover:false});
     map.addLayer(group);
     map.on("click",e=>handlers.current.onPick?.([e.latlng.lng,e.latlng.lat]));
     instance.current={L,map,group,markers:new Map()};
     setReady(true);
   }).catch(()=>setError("Map unavailable. Use the list or coordinate fields."));
   return ()=>{gone=true;instance.current?.map.remove();instance.current=null;};
 },[]);
 const lng=origin?.[0],lat=origin?.[1];
 useEffect(()=>{
   if(!ready)return;
   const m=instance.current;
   if(m.pin)m.map.removeLayer(m.pin);
   if(!Number.isFinite(lat)||!Number.isFinite(lng))return;
   const icon=m.L.divIcon({className:"geo-pin",html:editable?"P":"●",iconSize:[24,24]});
   m.pin=m.L.marker([lat,lng],{icon,draggable:editable,title:editable?"Property location":"Selected location"}).addTo(m.map);
   m.pin.on("dragend",()=>{const p=m.pin.getLatLng();handlers.current.onPick?.([p.lng,p.lat]);});
   m.map.setView([lat,lng],m.positioned?m.map.getZoom():14);
   m.positioned=true;
 },[lat,lng,ready,editable]);
 useEffect(()=>{
   if(!ready)return;
   const {L,group,markers}=instance.current;
   group.clearLayers();markers.clear();
   for(const h of hotels){
     const c=h.location?.coordinates;if(!c)continue;
     const el=document.createElement("div");
     const title=document.createElement("strong");title.textContent=h.name;el.append(title);
     const line=document.createElement("p");line.textContent="₹"+h.price+" per night";el.append(line);
     const a=document.createElement("a");a.textContent="View property";a.href="/hotel/"+encodeURIComponent(h._id)+(h.stayQuery?"?"+h.stayQuery:"");el.append(a);
     const marker=L.marker([c[1],c[0]],{title:h.name,icon:L.divIcon({className:"geo-price",html:"₹"+Number(h.price),iconSize:[64,26]})}).bindPopup(el);
     marker.on("click",()=>handlers.current.onSelect?.(h._id));
     markers.set(h._id,marker);group.addLayer(marker);
   }
 },[hotels,ready]);
 useEffect(()=>{if(!ready||!selected)return;const m=instance.current,marker=m.markers.get(selected);if(marker)m.group.zoomToShowLayer(marker,()=>marker.openPopup());},[ready,selected]);
 return <div><div aria-label="Interactive location map" ref={host} className="geo-map"/>{error&&<p role="alert">{error}</p>}
 {onArea&&<button className="demo-action mt-2" type="button" disabled={!ready} onClick={()=>{const map=instance.current.map,b=map.getBounds(),c=map.getCenter();onArea([c.lng,c.lat],[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()]);}}>Search this area</button>}</div>;
}
