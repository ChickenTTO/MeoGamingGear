"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  Download,
  FileText,
  FolderOpen,
  Globe,
  PlayCircle,
  Search,
  X,
} from "lucide-react";
import { DRIVER_TABS, type DriverFilterTab, type DriverKind } from "@/data/drivers";
import { trackChannelClick } from "@/lib/tracking";
import type { DriverRecord, SiteSettingsRecord } from "@/lib/types";
import { TiltCard } from "./TiltCard";
import { APPLE_EASE, REVEAL_TRANSITION, VIEWPORT_ONCE } from "./motion";

interface DriverHubProps {
  settings: SiteSettingsRecord;
  drivers: DriverRecord[];
}

function DriverKindIcon({ kind }: { kind: DriverKind }) {
  const cls = "h-[18px] w-[18px] text-current";
  if (kind === "video") return <PlayCircle className={cls} strokeWidth={1.5} />;
  if (kind === "web-via") return <Globe className={cls} strokeWidth={1.5} />;
  if (kind === "guide-doc") return <FileText className={cls} strokeWidth={1.5} />;
  if (kind === "folder") return <FolderOpen className={cls} strokeWidth={1.5} />;
  return <Download className={cls} strokeWidth={1.5} />;
}

function getQuickActionUrl(action: { url: string; kind: DriverKind }): string {
  if (action.kind === "driver") {
    const match = action.url.match(
      /^https:\/\/drive\.google\.com\/file\/d\/([^/]+)\/view/
    );
    if (match?.[1]) {
      return `https://drive.google.com/uc?export=download&id=${match[1]}`;
    }
  }
  return action.url;
}

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

export function DriverHub({ settings, drivers }: DriverHubProps) {
  const [activeTab, setActiveTab] = useState<DriverFilterTab>("featured");
  const [searchQuery, setSearchQuery] = useState("");

  const isSearching = searchQuery.trim().length > 0;

  const filteredDrivers = useMemo(() => {
    const query = normalizeVietnamese(searchQuery);

    if (query) {
      return drivers.filter((entry) => {
        const haystack = normalizeVietnamese(
          [
            entry.title,
            entry.brand,
            entry.kicker,
            entry.description,
            entry.fileMeta,
            ...entry.compatibleModels,
            ...entry.searchKeywords,
          ].join(" ")
        );
        return haystack.includes(query);
      });
    }

    return drivers.filter((entry) => entry.tabs.includes(activeTab));
  }, [activeTab, searchQuery, drivers]);

  const activeTabObj = DRIVER_TABS.find((t) => t.id === activeTab);
  const activeTabLabel = isSearching
    ? "Kết quả tìm kiếm"
    : activeTabObj?.label ?? "Sản phẩm trên web";

  return (
    <section
      id="driver"
      className="relative w-full bg-black/48 border-y border-steel/45 py-90 sm:py-[112px]"
    >
      <div className="mx-auto max-w-[1200px] px-16 sm:px-24">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={REVEAL_TRANSITION}
          className="mb-32 flex flex-col gap-20 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="galaxy-header-scrim max-w-[700px]">
            <p className="galaxy-text-shadow text-utility-nav font-semibold leading-[16px] tracking-utility-nav text-copper-new uppercase">
              TRUNG TÂM PHẦN MỀM &amp; DRIVER
            </p>
            <h2 className="rgb-text-flow mt-10 font-sf-pro-display text-[32px] sm:text-[48px] font-semibold leading-[1.12] tracking-[-0.4px]">
              Tải Driver chính thức.
            </h2>
            <p className="galaxy-text-shadow mt-12 text-[16px] sm:text-section-nav font-normal leading-section-nav tracking-[-0.2px] text-porcelain/85">
              Tổng hợp đầy đủ phần mềm, hướng dẫn cài đặt và công cụ tùy chỉnh chính hãng do {settings.name} lưu trữ và kiểm duyệt.
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full lg:max-w-[380px]">
            <label htmlFor="driver-search" className="sr-only">
              Tìm kiếm driver theo tên sản phẩm hoặc hãng
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-20 h-[16px] w-[16px] text-[#b4b4be]"
                strokeWidth={1.5}
              />
              <input
                id="driver-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên phím, chuột, hãng (VD: ATK, Aula...)"
                className="w-full rounded-full-3 bg-obsidian/88 backdrop-blur-md border border-slate pl-[46px] pr-[42px] py-12 text-body text-porcelain placeholder:text-[#a8a8b2] transition-colors focus:border-apple-blue focus:outline-1 focus:outline-apple-blue focus:outline-offset-1"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-14 inline-flex h-[24px] w-[24px] items-center justify-center rounded-full-5 text-ash hover:text-porcelain transition-colors cursor-pointer"
                >
                  <X className="h-[15px] w-[15px]" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Category Filter Bar */}
        <div className="mb-32">
          <div className="flex flex-col gap-12 lg:flex-row lg:items-center lg:justify-between rounded-2xl bg-graphite/95 border border-[#282828] px-16 py-12 sm:px-20">
            <div className="flex items-baseline justify-between lg:justify-start gap-12">
              <span className="font-sf-pro-display text-product-label font-semibold leading-product-label tracking-product-label text-porcelain">
                {activeTabLabel}
              </span>
              <span className="text-utility-nav font-normal text-ash tabular-spec">
                {filteredDrivers.length} mục
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Nhóm driver"
              className="flex items-center gap-6 overflow-x-auto no-scrollbar pb-[2px] lg:pb-0"
            >
              {DRIVER_TABS.map((tab) => {
                const isActive = !isSearching && activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSearchQuery("");
                      setActiveTab(tab.id);
                    }}
                    className={`rgb-hover-pill relative shrink-0 rounded-full-5 border border-transparent px-14 py-7 text-body font-medium leading-[20px] tracking-body transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? "text-porcelain"
                        : "text-ash hover:text-porcelain"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="driverFilterIndicator"
                        transition={{ duration: 0.32, ease: APPLE_EASE }}
                        className="absolute inset-0 rounded-full-5 bg-carbon border border-steel"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3-Column Driver Cards */}
        {filteredDrivers.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-24"
          >
            <AnimatePresence mode="popLayout">
              {filteredDrivers.map((entry) => (
                <motion.article
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.98,
                    transition: { duration: 0.14, ease: APPLE_EASE },
                  }}
                  transition={{ duration: 0.34, ease: APPLE_EASE }}
                  className="h-full"
                >
                  <TiltCard
                    maxTilt={6.5}
                    className="rgb-hover-card group flex h-full flex-col justify-between rounded-3xl bg-obsidian/90 backdrop-blur-xl border border-steel p-24"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-12">
                        <p
                          className={`text-utility-nav font-semibold leading-[16px] tracking-utility-nav uppercase ${
                            entry.isFeaturedProductDriver
                              ? "text-copper-new"
                              : "text-ash"
                          }`}
                        >
                          {entry.kicker}
                        </p>
                        <a
                          href={getQuickActionUrl(entry.primaryAction)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={entry.primaryAction.label}
                          title={entry.primaryAction.label}
                          className="tilt-pop-sm rgb-icon-box relative z-20 inline-flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-2xl bg-graphite border border-steel text-porcelain hover:bg-carbon hover:text-electric-link hover:scale-105 active:scale-95 transition-[transform,color,background-color,border-color,box-shadow] duration-200 cursor-pointer"
                        >
                          <DriverKindIcon kind={entry.primaryAction.kind} />
                        </a>
                      </div>

                      <h3 className="mt-14 font-sf-pro-display text-product-label font-semibold leading-product-label tracking-product-label text-porcelain">
                        {entry.title}
                      </h3>

                      {entry.compatibleModels.length > 0 && (
                        <div className="mt-12 flex flex-wrap gap-6">
                          {entry.compatibleModels.map((model) => (
                            <span
                              key={model}
                              className="inline-flex items-center rounded-full-5 bg-graphite border border-steel px-10 py-[3px] text-[11px] font-medium text-porcelain/90"
                            >
                              {model}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="mt-14 text-body font-normal leading-[1.5] tracking-body text-[#bcbcc6]">
                        {entry.description}
                      </p>
                    </div>

                    <div className="mt-20 border-t border-steel/70 pt-16">
                      {entry.fileMeta && (
                        <p className="text-utility-nav font-normal text-[#9e9ea8] tabular-spec truncate">
                          {entry.fileMeta}
                        </p>
                      )}

                      <div className="mt-12 flex flex-col gap-8">
                        <a
                          href={entry.primaryAction.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-4 text-body font-medium text-electric-link hover:underline w-fit"
                        >
                          <span>{entry.primaryAction.label}</span>
                          <ChevronRight
                            className="h-[15px] w-[15px]"
                            strokeWidth={1.5}
                          />
                        </a>

                        {entry.secondaryAction && (
                          <a
                            href={entry.secondaryAction.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-4 text-utility-nav font-normal text-ash hover:text-porcelain transition-colors w-fit"
                          >
                            <span>{entry.secondaryAction.label}</span>
                            <ChevronRight
                              className="h-[13px] w-[13px]"
                              strokeWidth={1.5}
                            />
                          </a>
                        )}
                      </div>
                    </div>
                  </TiltCard>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="rounded-3xl bg-obsidian border border-steel p-32 text-center">
            <p className="font-sf-pro-display text-product-label font-semibold text-porcelain">
              Không tìm thấy driver cho &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-8 text-body text-ash">
              Thử tìm theo tên hãng hoặc nhắn trực tiếp qua Zalo để shop gửi đúng bản cài đặt mới nhất.
            </p>
            <div className="mt-20 flex flex-wrap items-center justify-center gap-12">
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="rgb-hover-pill inline-flex items-center justify-center rounded-full-5 border border-slate px-16 py-8 text-body text-porcelain cursor-pointer"
              >
                Xóa bộ lọc
              </button>
              <a
                href={settings.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackChannelClick({ channel: "zalo", source: "driver-empty" })
                }
                className="rgb-hover-cta inline-flex items-center justify-center rounded-full-2 bg-apple-blue px-20 py-8 text-body font-medium text-white hover:bg-[#0077ed]"
              >
                Nhắn Zalo hỗ trợ cài đặt
              </a>
            </div>
          </div>
        )}

        {/* Bottom Support Bar */}
        <div className="mt-32 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-16 rounded-2xl bg-obsidian/90 backdrop-blur-xl border border-steel px-24 py-16">
          <div className="flex items-center gap-12">
            <FolderOpen
              className="h-[20px] w-[20px] shrink-0 text-porcelain"
              strokeWidth={1.5}
            />
            <p className="text-body text-[#bcbcc6]">
              Toàn bộ thư mục gốc{" "}
              <span className="text-porcelain font-medium">
                Kho Driver {settings.name}
              </span>{" "}
              được cập nhật liên tục trên Google Drive.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-16 shrink-0">
            <a
              href={settings.driveRootUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-4 text-body font-medium text-electric-link hover:underline whitespace-nowrap"
            >
              <span>Mở Google Drive tổng</span>
              <ChevronRight className="h-[15px] w-[15px]" strokeWidth={1.5} />
            </a>
            <a
              href={settings.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackChannelClick({ channel: "zalo", source: "driver-footer" })
              }
              className="inline-flex items-center gap-4 text-body font-normal text-porcelain hover:text-electric-link transition-colors whitespace-nowrap"
            >
              <span>Cần hỗ trợ cài đặt? Nhắn Zalo</span>
              <ChevronRight className="h-[15px] w-[15px]" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
