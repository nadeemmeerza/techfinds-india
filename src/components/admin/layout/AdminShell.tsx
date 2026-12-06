"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { CurrentAdmin } from "@/lib/admin-auth";
import LogoutButton from "../Dashboard/LogoutButton";

import styles from "./AdminShell.module.scss";

interface AdminShellProps {
  admin: CurrentAdmin;
  children: ReactNode;
}

const navigation = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: "⌂",
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: "▣",
  },
  {
    label: "Buying Guides",
    href: "/admin/guides",
    icon: "▤",
  },
  {
    label: "Homepage Showcase",
    href: "/admin/showcase",
    icon: "✦",
  },

  {
    label: "View Website",
    href: "/",
    icon: "🌐",
  },
];

export default function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/admin/dashboard" className={styles.brand}>
          <span className={styles.brandIcon}>T</span>

          <span>
            TechFinds
            <small>INDIA CMS</small>
          </span>
        </Link>

        <div className={styles.navigation}>
          <p className={styles.navLabel}>WORKSPACE</p>

          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin/dashboard" &&
                pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                target={item.href === "/" ? "_blank" : undefined}
                rel={item.href === "/" ? "noopener noreferrer" : undefined}
                className={`${styles.navItem} ${isActive ? styles.active : ""}`}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className={styles.sidebarFooter}>
          <span className={styles.onlineIndicator} />
          Admin workspace
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <span>Workspace</span>
            <span>/</span>
            <strong>
              {navigation.find(
                (item) =>
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`),
              )?.label ?? "Admin"}
            </strong>
          </div>

          <div className={styles.profile}>
            <div className={styles.avatar}>
              {admin.name.charAt(0).toUpperCase()}
            </div>

            <div className={styles.profileInfo}>
              <strong>{admin.name}</strong>
              <span>{admin.email}</span>
            </div>

            <LogoutButton />
          </div>
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
