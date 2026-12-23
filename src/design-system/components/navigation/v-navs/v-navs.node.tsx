// src/design-system/components/navigation/v-navs/v-navs.node.tsx

import { useVNavsContext } from "@/design-system/components/navigation/v-navs/v-navs.context";
import { VNavExpandedGroup } from "@/design-system/components/navigation/v-navs/v-navs.expanded-group";
import { VNavExpandedLeaf } from "@/design-system/components/navigation/v-navs/v-navs.expanded-leaf";
import { VNavRailGroup } from "@/design-system/components/navigation/v-navs/v-navs.rail-group";
import { VNavRailLeaf } from "@/design-system/components/navigation/v-navs/v-navs.rail-leaf";
import type {
  VNavModeProps,
  VNavNodeProps,
} from "@/design-system/components/navigation/v-navs/v-navs.type";
import { t } from "@/shared/libs/i18n";

export const VNavNode = (props: VNavNodeProps) => {
  // Props
  const { node, depth = 0 } = props;

  // Contexts
  const { navs, activeKey, activePathKeys, expanded, navNodeProps } =
    useVNavsContext();

  // Derived Values
  const nav = navs[node.key];
  if (!nav) return null;

  const navTitle = nav.title || (nav.titleKey ? t[nav.titleKey]() : "");
  const hasChildren = !!node.children?.length;
  const isSubNav = depth > 0;
  const isActive = activeKey === node.key;
  const isAncestorActive = activePathKeys.has(node.key) && !isActive;
  const resolvedNavNodeProps =
    typeof navNodeProps === "function"
      ? navNodeProps(node, nav)
      : (navNodeProps ?? {});

  const modeProps: VNavModeProps = {
    node,
    nav,
    navTitle,
    isActive,
    isAncestorActive,
    isSubNav,
    depth,
    resolvedNavNodeProps,
  };

  if (!expanded && !hasChildren) {
    return <VNavRailLeaf {...modeProps} />;
  }

  if (!expanded && hasChildren) {
    return <VNavRailGroup {...modeProps} />;
  }

  if (!hasChildren) {
    return <VNavExpandedLeaf {...modeProps} />;
  }

  return <VNavExpandedGroup {...modeProps} />;
};

