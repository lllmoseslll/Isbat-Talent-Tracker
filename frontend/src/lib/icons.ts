/**
 * Central icon registry.
 * All icons come from react-icons/ri (Remix Icons) — a single,
 * consistent set used throughout the app.
 *
 * Import from here instead of from react-icons directly so that
 * the entire icon set can be swapped in one place.
 */

export {
  // Navigation & arrows
  RiArrowRightLine      as IconArrowRight,
  RiArrowLeftLine       as IconArrowLeft,
  RiArrowRightSLine     as IconChevronRight,
  RiArrowLeftSLine      as IconChevronLeft,
  RiArrowUpLine         as IconArrowUp,
  RiArrowDownLine       as IconArrowDown,

  // Actions
  RiAddLine             as IconPlus,
  RiDeleteBinLine       as IconTrash,
  RiEditLine            as IconEdit,
  RiRefreshLine         as IconRefresh,
  RiSearchLine          as IconSearch,
  RiFilterLine          as IconFilter,
  RiExternalLinkLine    as IconExternalLink,
  RiDownloadLine        as IconDownload,
  RiUploadLine          as IconUpload,
  RiShareLine           as IconShare,
  RiFileCopyLine        as IconCopy,
  RiCloseLine           as IconClose,
  RiCheckLine           as IconCheck,

  // Status & feedback
  RiCheckboxCircleLine  as IconCheckCircle,
  RiCloseCircleLine     as IconXCircle,
  RiAlertLine           as IconAlert,
  RiInformationLine     as IconInfo,
  RiLoader4Line         as IconLoader,
  RiTimeLine            as IconClock,
  RiCalendarLine        as IconCalendar,

  // People & identity
  RiUserLine            as IconUser,
  RiUserAddLine         as IconUserAdd,
  RiTeamLine            as IconUsers,
  RiShieldLine          as IconShield,
  RiLogoutBoxLine       as IconLogout,

  // Brand / app
  RiBrainLine           as IconBrain,
  RiMagicLine           as IconSparkles,
  RiFlashlightLine      as IconZap,
  RiStarLine            as IconStar,
  RiStarFill            as IconStarFilled,
  RiAwardLine           as IconAward,
  RiMedalLine           as IconMedal,
  RiTrophyLine          as IconTrophy,

  // Career / education
  RiBriefcaseLine       as IconBriefcase,
  RiBookOpenLine        as IconBookOpen,
  RiGraduationCapLine   as IconGradCap,
  RiClipboardLine       as IconClipboard,
  RiBarChartLine        as IconBarChart,
  RiLineChartLine       as IconLineChart,
  RiPieChartLine        as IconPieChart,
  RiStockLine           as IconTrendingUp,    // RiTrendingUpLine doesn't exist in this version
  RiIncreaseDecreaseLine as IconTrendingDown, // closest equivalent
  RiCrosshair2Line      as IconTarget,        // RiTargetLine doesn't exist in this version
  RiCompassLine         as IconCompass,
  RiRoadMapLine         as IconRoadmap,
  RiLightbulbLine       as IconLightbulb,

  // Communication
  RiMailLine            as IconMail,
  RiPhoneLine           as IconPhone,
  RiChatNewLine         as IconChatNew,
  RiMessage2Line        as IconMessage,
  RiBellLine            as IconBell,
  RiBellFill            as IconBellFilled,

  // Location & globe
  RiMapPinLine          as IconMapPin,
  RiGlobalLine          as IconGlobe,
  RiGlobeLine           as IconGlobe2,

  // Layout & UI
  RiDashboard3Line      as IconDashboard,
  RiLayoutGridLine      as IconGrid,
  RiMenuLine            as IconMenu,
  RiMoreLine            as IconMore,
  RiSettings4Line       as IconSettings,
  RiMoonLine            as IconMoon,
  RiSunLine             as IconSun,
  RiEyeLine             as IconEye,
  RiEyeOffLine          as IconEyeOff,

  // Finance
  RiMoneyDollarCircleLine as IconDollar,
  RiCoinLine              as IconCoin,

} from 'react-icons/ri';
