// src/design-system/components/shell/app-nav-title/app-nav-title.tsx

import { getNavKeyFromPathname } from "@/design-system/components/navigation/utils/navs.utils";
import type { AppNavTitleProps } from "@/design-system/components/shell/app-nav-title/app-nav-title.type";
import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";
import { Heading } from "@/design-system/components/typography/heading/heading";
import {
  APP_NAVS_SSOT,
  INTERNAL_APP_NAVS_SSOT,
} from "@/shared/constants/app.navs";
import { t } from "@/shared/libs/i18n";
import type { ParameterlessTranslationKey } from "@/shared/libs/i18n/translation.type";
import type { NavItem } from "@/shared/types/nav.type";
import { useLocation } from "@tanstack/react-router";

export const AppNavTitle = (props: AppNavTitleProps) => {
  // Props
  const { navs: propNavsMap, ...restProps } = props;

  // Hooks
  const pathname = useLocation().pathname;

  // Derived Values
  const effectiveNavs =
    propNavsMap ??
    (pathname.startsWith("/internal") ? INTERNAL_APP_NAVS_SSOT : APP_NAVS_SSOT);

  // Constants
  const navKey =
    getNavKeyFromPathname(effectiveNavs, pathname) ??
    (effectiveNavs !== INTERNAL_APP_NAVS_SSOT
      ? getNavKeyFromPathname(INTERNAL_APP_NAVS_SSOT, pathname)
      : getNavKeyFromPathname(APP_NAVS_SSOT, pathname));

  const resolvedNavsMap: Record<string, NavItem> =
    navKey && navKey in effectiveNavs
      ? (effectiveNavs as Record<string, NavItem>)
      : (INTERNAL_APP_NAVS_SSOT as Record<string, NavItem>);

  const navItem = navKey ? resolvedNavsMap[navKey] : undefined;
  const navTitle = navItem
    ? (t[navItem.titleKey as ParameterlessTranslationKey] as () => string)()
    : "";

  return (
    <HeaderContainer {...restProps}>
      {navTitle && <Heading>{navTitle}</Heading>}
    </HeaderContainer>
  );
};
