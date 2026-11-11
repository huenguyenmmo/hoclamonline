"use client";
import { useState } from "react";
export function RemoteImage({src,alt,className=""}:{src?:string|null;alt:string;className?:string}) {
  const [failed,setFailed]=useState<string|null>(null);
  return src && failed!==src ? /* eslint-disable-next-line @next/next/no-img-element */
    <img src={src} alt={alt} className={className} loading="lazy" onError={()=>setFailed(src)}/> : <div className={className+" flex items-center justify-center bg-blue-50 text-blue-600 text-xs p-2 text-center"}>{src?"Không tải được ảnh":"Chưa có ảnh"}</div>;
}
