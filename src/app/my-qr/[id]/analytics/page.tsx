"use client";import {useEffect,useState, Suspense} from "react";import {useParams} from "next/navigation";import {toast} from "sonner";import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from "recharts";
type Stats={total:number;daily:{_id:string;scans:number}[];devices:{_id:string;scans:number}[]};function AnalyticsInner(){const {id}=useParams<{id:string}>();const [stats,setStats]=useState<Stats|null>(null);useEffect(()=>{const token=sessionStorage.getItem(`qr-token-${id}`)||prompt("Enter this QR's management token to view analytics:");if(!token)return;sessionStorage.setItem(`qr-token-${id}`,token);fetch(`/api/qr/${id}/analytics`,{headers:{"x-management-token":token}}).then(async r=>{const j=await r.json();if(!r.ok)throw new Error(j.error);setStats(j)}).catch(e=>toast.error(e.message))},[id]);return <main className="container" style={{padding:"45px 0"}}><div className="eyebrow">Performance</div><h1 style={{fontSize:36}}>QR analytics</h1>{!stats?<p className="muted">Enter your management token to load scan data.</p>:<><div className="panel" style={{padding:24,margin:"20px 0",maxWidth:260}}><div className="muted">Total scans</div><div style={{fontSize:42,fontWeight:800}}>{stats.total}</div></div><section className="panel" style={{padding:24}}><h2>Daily scans · Last 30 days</h2><div style={{height:300}}><ResponsiveContainer width="100%" height="100%"><BarChart data={stats.daily}><XAxis dataKey="_id"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="scans" fill="#5b5ce2" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div></section><section className="panel" style={{padding:24,marginTop:18}}><h2>Devices</h2>{stats.devices.map(d=><p key={d._id}>{d._id}: <b>{d.scans}</b></p>)}</section></>}</main>}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: "48px 0" }}>লোড হচ্ছে...</div>}>
      <AnalyticsInner />
    </Suspense>
  );
}
