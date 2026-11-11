"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Zap, Heart, Phone, Mail, MapPin } from "lucide-react";
import { BRAND_CONFIG, FOOTER_LINK_GROUPS } from "@/config/navigation";
import { Container } from "./Container";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const [contacts, setContacts] = useState({
    hotline: "0988.888.999",
    email: "hotro@hoclamonline.com",
    address: "Hà Nội & TP. Hồ Chí Minh",
    facebookUrl: "https://facebook.com/hoclamonline",
    youtubeUrl: "https://youtube.com/@hoclamonline",
    zaloNumber: "0988888999",
    copyrightText: BRAND_CONFIG.copyright,
  });

  useEffect(() => {
    try {
      const stored = localStorage.getItem("hlo_site_settings");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.contacts) {
          setContacts((prev) => ({ ...prev, ...parsed.contacts }));
        }
      }
    } catch {}
  }, []);

  return (
    <footer className="site-footer">
      <Container>
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/">
              <BrandLogo />
            </Link>
            <p>Nền tảng đào tạo kỹ năng số & công cụ MMO thực chiến</p>
            <div className="mt-4 space-y-1.5 text-xs text-slate-400">
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>Hotline: {contacts.hotline}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>{contacts.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span>{contacts.address}</span>
              </p>
            </div>
          </div>

          {FOOTER_LINK_GROUPS.map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((link) => (
                  <li key={link.label}>
                    {["/khoa-hoc", "/cong-cu-ai", "/giang-vien", "/blog", "/gioi-thieu", "/huong-dan", "/chinh-sach-bao-mat", "/lien-he"].includes(
                      link.href
                    ) ? (
                      <Link href={link.href}>{link.label}</Link>
                    ) : (
                      <span>{link.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3>KẾT NỐI</h3>
            <div className="social-names">
              <a href={contacts.facebookUrl} target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
              <a href={contacts.youtubeUrl} target="_blank" rel="noopener noreferrer">
                YouTube
              </a>
              <a href="https://tiktok.com/@hoclamonline" target="_blank" rel="noopener noreferrer">
                TikTok
              </a>
              <a href={`https://zalo.me/${contacts.zaloNumber}`} target="_blank" rel="noopener noreferrer">
                Zalo
              </a>
            </div>
          </div>

          <div className="footer-quote">
            <Zap aria-hidden="true" />
            <p>“{BRAND_CONFIG.quote}”</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>{contacts.copyrightText}</p>
          <p className="made-with">
            Phát triển với tinh thần thực chiến <Heart aria-label="yêu thích" /> phục vụ cộng đồng làm online
          </p>
        </div>
      </Container>
    </footer>
  );
}
