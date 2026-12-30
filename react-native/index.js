/**
 * Boodoo React Native Component Suite
 * Modular, tree-shakeable, pure native components with zero DOM dependencies.
 */

// Theme Context & Presets
export {
  BoodooProvider,
  useTheme,
  defaultLightTheme,
  defaultDarkTheme,
  createComponentSpacing,
  defaultComponentSpacing,
} from './theme.js';
export { boodooPaperLightTheme, boodooPaperDarkTheme } from './paper.js';

// Typography
export { Text, Heading } from './typography.js';

// Game Components
export {
  HealthBar,
  XPProgressBar,
  CurrencyBadge,
  RarityBadge,
  EquipmentSlotCard,
  RewardTile,
  GameStatBar,
} from './game.js';

// Layout Primitives (Gluestack / Tamagui)
export { Box, HStack, XStack, VStack, YStack, Center, ZStack, Pressable, Grid } from './layout.js';

// Buttons & Actions
export {
  Button,
  ButtonGroup,
  IconButton,
  FAB,
  SegmentedButtons,
  SpeedDial,
  SpeedDialAction,
} from './buttons.js';

// Surfaces & Cards
export {
  Card,
  Surface,
  Divider,
  Separator,
  PricingCard,
  Tile,
  StatWidget,
  BentoGrid,
  BentoItem,
} from './surfaces.js';

// Forms & Inputs
export {
  TextInput,
  Input,
  TextField,
  Textarea,
  TextArea,
  Searchbar,
  SearchBar,
  HelperText,
  Checkbox,
  CheckBox,
  RadioButton,
  Radio,
  RadioGroup,
  Switch,
  Toggle,
  Slider,
  Stepper,
  Select,
  Picker,
  ToggleButton,
  OtpInput,
  PinInput,
  Rating,
  RatingInput,
  StarRating,
  ColorSwatchPicker,
  ChipInput,
  TagInput,
} from './inputs.js';

// Data Display
export {
  Chip,
  Badge,
  Avatar,
  ChatBubble,
  AIStream,
  FilterPill,
  BarChart,
  DonutChart,
  LineChart,
  EmptyState,
  Timeline,
  TimelineItem,
  StepIndicator,
  StepperWizard,
  KpiCard,
} from './data-display.js';

// Feedback & Status
export {
  ActivityIndicator,
  Spinner,
  ProgressBar,
  Progress,
  Skeleton,
  Alert,
  Banner,
  Toast,
  Snackbar,
} from './feedback.js';

// Lists & Tables
export {
  List,
  ListItem,
  DataTable,
  Table,
  Accordion,
  AccordionItem,
  SwipeActionItem,
  SwipeableRow,
} from './lists.js';

// Navigation & Headers
export {
  Appbar,
  Header,
  TopNavigation,
  Drawer,
  BottomNavigation,
  Tabs,
  PageControl,
} from './navigation.js';

// Overlays, Modals & Sheets
export {
  Dialog,
  AlertDialog,
  Modal,
  Overlay,
  BottomSheet,
  Actionsheet,
  ActionSheet,
  Sheet,
  Menu,
  Popover,
  Tooltip,
  Portal,
  TouchableRipple,
} from './overlays.js';

// Native Platform Chrome
export {
  NativeWindow,
  NativeTitlebar,
  NativeButton,
  NativeCard,
  NativeSidebar,
  NativeAppBar,
  NativeToolbar,
} from './native.js';
