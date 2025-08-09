/* Brain Spark Knowledge Management Platform - UI Components Index */
/* Task 16.2 - Core UI Components & Layout System */
/* Based on Figma Design Analysis (2-938-SECTION.png, 2-431-SECTION.png) */

// Enhanced Base Components with Brain Spark Theming
export { Button, buttonVariants } from './button';
export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent, CardAction } from './card';
export { Badge, badgeVariants } from './badge';
export { Input } from './input';

// Progress & Status Components
export { Progress } from './progress';
export { 
  ProgressBar, 
  CircularProgress, 
  MilestoneProgress, 
  MilestoneDots,
  type ProgressBarProps,
  type CircularProgressProps,
  type MilestoneProgressProps,
  type MilestoneDotsProps
} from './progress-indicators';

// Platform Integration Components
export {
  PlatformIcon,
  PlatformIconGrid,
  PlatformBadge,
  GitHubIcon,
  YouTubeIcon,
  MediumIcon,
  type PlatformIconProps,
  type PlatformIconGridProps,
  type PlatformBadgeProps
} from './platform-icons';

// Existing shadcn/ui Components (Enhanced)
export { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from './accordion';
export { Alert, AlertDescription, AlertTitle } from './alert';
export { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './alert-dialog';
export { AspectRatio } from './aspect-ratio';
export { Avatar, AvatarImage, AvatarFallback } from './avatar';
export { Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from './breadcrumb';
export { Calendar } from './calendar';
export { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, type CarouselApi } from './carousel';
export { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from './chart';
export { Checkbox } from './checkbox';
export { Collapsible, CollapsibleTrigger, CollapsibleContent } from './collapsible';
export { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator } from './command';
export { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuCheckboxItem, ContextMenuRadioItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, ContextMenuGroup, ContextMenuPortal, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuRadioGroup } from './context-menu';
export { Dialog, DialogPortal, DialogOverlay, DialogClose, DialogTrigger, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from './dialog';
export { Drawer, DrawerPortal, DrawerOverlay, DrawerTrigger, DrawerClose, DrawerContent, DrawerHeader, DrawerFooter, DrawerTitle, DrawerDescription } from './drawer';
export { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuGroup, DropdownMenuPortal, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuRadioGroup } from './dropdown-menu';
export { Form, FormItem, FormLabel, FormControl, FormDescription, FormMessage, FormField } from './form';
export { HoverCard, HoverCardTrigger, HoverCardContent } from './hover-card';
export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from './input-otp';
export { Label } from './label';
export { Menubar, MenubarMenu, MenubarTrigger, MenubarContent, MenubarItem, MenubarSeparator, MenubarLabel, MenubarCheckboxItem, MenubarRadioGroup, MenubarRadioItem, MenubarPortal, MenubarSubContent, MenubarSubTrigger, MenubarGroup, MenubarSub, MenubarShortcut } from './menubar';
export { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuContent, NavigationMenuTrigger, NavigationMenuLink, NavigationMenuIndicator, NavigationMenuViewport, navigationMenuTriggerStyle } from './navigation-menu';
export { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from './pagination';
export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor } from './popover';
export { RadioGroup, RadioGroupItem } from './radio-group';
export { ResizablePanelGroup, ResizablePanel, ResizableHandle } from './resizable';
export { ScrollArea, ScrollBar } from './scroll-area';
export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem, SelectSeparator, SelectScrollUpButton, SelectScrollDownButton } from './select';
export { Separator } from './separator';
export { Sheet, SheetPortal, SheetOverlay, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription } from './sheet';
export { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupAction, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInput, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuSkeleton, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarSeparator, SidebarTrigger, useSidebar } from './sidebar';
export { Skeleton } from './skeleton';
export { Slider } from './slider';
export { Sonner } from './sonner';
export { Switch } from './switch';
export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption } from './table';
export { Tabs, TabsList, TabsTrigger, TabsContent } from './tabs';
export { Textarea } from './textarea';
export { ToggleGroup, ToggleGroupItem } from './toggle-group';
export { Toggle, toggleVariants } from './toggle';
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from './tooltip';

// Utility Hooks
export { useMobile } from './use-mobile';

// Component Types
export type ComponentSize = 'sm' | 'md' | 'lg';
export type ComponentVariant = 'primary' | 'secondary' | 'actionable' | 'ghost';
export type ComponentState = 'default' | 'hover' | 'active' | 'disabled' | 'loading';

// Theme Types
export type BrainSparkTheme = {
  colors: {
    primary: string;
    secondary: string;
    actionable: string;
    background: string;
    text: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
};