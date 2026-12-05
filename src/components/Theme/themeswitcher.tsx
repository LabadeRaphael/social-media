'use client';

import { useId, useState } from 'react';
import {
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import { Sun, Moon, Laptop, Check } from 'lucide-react';
import { useThemeMode } from './themeprovider';

type ThemeMode = 'light' | 'dark' | 'system';

const themeOptions: {
  value: ThemeMode;
  label: string;
  Icon: typeof Sun;
}[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Laptop },
];

export const ThemeSwitcher = () => {
  const theme = useTheme();
  const { mode, setMode } = useThemeMode();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const menuId = useId();
  const isOpen = Boolean(anchorEl);

  const selectedOption = themeOptions.find(
    (option) => option.value === mode,
  );

  const CurrentIcon = selectedOption?.Icon ?? Laptop;

  const handleOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleModeChange = (newMode: ThemeMode) => {
    setMode(newMode);
    handleClose();
  };

  return (
    <>
      <Tooltip title="Change theme" arrow>
        <IconButton
          onClick={handleOpen}
          size="small"
          aria-label="Change theme"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={isOpen ? menuId : undefined}
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            color: 'text.secondary',
            transition: 'all 0.2s ease',
            '&:hover': {
              color: 'primary.main',
              backgroundColor: alpha(
                theme.palette.primary.main,
                0.1,
              ),
            },
          }}
        >
          <CurrentIcon size={19} strokeWidth={1.8} />
        </IconButton>
      </Tooltip>

      <Menu
        id={menuId}
        anchorEl={anchorEl}
        open={isOpen}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        slotProps={{
          paper: {
            elevation: 0,
            sx: {
              mt: 1,
              minWidth: 170,
              borderRadius: 2.5,
              border: `1px solid ${theme.palette.divider}`,
              backgroundColor: 'background.paper',
              boxShadow: theme.shadows[4],
              overflow: 'hidden',
              '& .MuiList-root': {
                p: 0.75,
              },
            },
          },
        }}
      >
        {themeOptions.map(({ value, label, Icon }) => {
          const isSelected = mode === value;

          return (
            <MenuItem
              key={value}
              selected={isSelected}
              onClick={() => handleModeChange(value)}
              aria-current={isSelected ? 'true' : undefined}
              sx={{
                minHeight: 42,
                px: 1.5,
                borderRadius: 1.5,
                gap: 1,
                '&.Mui-selected': {
                  backgroundColor: alpha(
                    theme.palette.primary.main,
                    0.12,
                  ),
                },
                '&.Mui-selected:hover': {
                  backgroundColor: alpha(
                    theme.palette.primary.main,
                    0.18,
                  ),
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 30,
                  color: isSelected
                    ? 'primary.main'
                    : 'text.secondary',
                }}
              >
                <Icon size={17} strokeWidth={1.8} />
              </ListItemIcon>

              <ListItemText
                primary={label}
                primaryTypographyProps={{
                  fontSize: 13.5,
                  fontWeight: isSelected ? 600 : 400,
                  color: isSelected
                    ? 'text.primary'
                    : 'text.secondary',
                }}
              />

              {isSelected && (
                <Check
                  size={16}
                  color={theme.palette.primary.main}
                  strokeWidth={2.2}
                />
              )}
            </MenuItem>
          );
        })}
      </Menu>
    </>
  );
};

