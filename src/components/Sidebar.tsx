"use client"

import { Box, Typography, Divider, Accordion, AccordionSummary, AccordionDetails, ListItem, Paper, List } from "@mui/material"
import { DragEvent } from "react"
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import FlashOnIcon from '@mui/icons-material/FlashOn'
import SendIcon from '@mui/icons-material/Send'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import AltRouteIcon from '@mui/icons-material/AltRoute'
import LoginIcon from '@mui/icons-material/Login'
import LogoutIcon from '@mui/icons-material/Logout'
import { useWorkflowStore } from "@/src/app/store/workflowStore"

const categories = [
    {
        title: 'Start / Entry Nodes',
        icon: <LoginIcon sx={{ fontSize: 20, mr: 1, color: '#673ab7' }} />,
        nodes: [
            { type: 'entry_trigger', label: 'Entry Trigger', color: '#673ab7' },
            { type: 'entry_manual', label: 'Manual / API Start', color: '#673ab7' },
            { type: 'entry_scheduled', label: 'Scheduled Start', color: '#673ab7' },
            { type: 'entry_event', label: 'Event-based Start', color: '#673ab7' },
        ]
    },
    {
        title: 'Triggers',
        icon: <FlashOnIcon sx={{ fontSize: 20, mr: 1, color: '#fbc02d' }} />,
        groups: [
            {
                title: 'User Behavior',
                nodes: [
                    { type: 'trigger_page_visit', label: 'Page Visit', color: '#fbc02d' },
                    { type: 'trigger_link_click', label: 'Link Click', color: '#fbc02d' },
                    { type: 'trigger_form_fill', label: 'Form Fill', color: '#fbc02d' },
                ]
            },
            {
                title: 'Communication',
                nodes: [
                    { type: 'trigger_email_open', label: 'Email Open', color: '#fbc02d' },
                    { type: 'trigger_email_click', label: 'Email Clicked', color: '#fbc02d' },
                ]
            },
            {
                title: 'Commerce',
                nodes: [
                    { type: 'trigger_purchase_made', label: 'Purchase Made', color: '#fbc02d' },
                    { type: 'trigger_abandoned_cart', label: 'Abandoned Cart', color: '#fbc02d' },
                ]
            }
        ]
    },
    {
        title: 'Combine Logic',
        icon: <AltRouteIcon sx={{ fontSize: 20, mr: 1, color: '#9c27b0' }} />,
        nodes: [
            { type: 'logic_and_or', label: 'AND / OR Logic', color: '#9c27b0' },
        ]
    },
    {
        title: 'Conditional Logic',
        icon: <AltRouteIcon sx={{ fontSize: 20, mr: 1, color: '#f50057' }} />,
        nodes: [
            { type: 'condition_if_else', label: 'If / Else', color: '#f50057' },
            { type: 'condition_switch', label: 'Switch Case', color: '#f50057' },
        ]
    },
    {
        title: 'Annotations',
        icon: <AltRouteIcon sx={{ fontSize: 20, mr: 1, color: '#fbc02d' }} />,
        nodes: [
            { type: 'sticky_note', label: 'Sticky Note / Annotation', color: '#fbc02d' },
        ]
    },
    {
        title: 'Actions',
        icon: <SendIcon sx={{ fontSize: 20, mr: 1, color: '#4caf50' }} />,
        nodes: [
            { type: 'action_send_email', label: 'Send Email', color: '#4caf50' },
            { type: 'action_update_score', label: 'Update Score', color: '#4caf50' },
            { type: 'action_add_to_list', label: 'Add to List', color: '#4caf50' },
        ]
    },
    {
        title: 'Flow Control',
        icon: <AccessTimeIcon sx={{ fontSize: 20, mr: 1, color: '#ff7043' }} />,
        nodes: [
            { type: 'flow_wait', label: 'Wait Step', color: '#ff7043' },
            { type: 'flow_choice', label: 'Choice (Branch)', color: '#ff7043' },
        ]
    },
    {
        title: 'End Nodes',
        icon: <LogoutIcon sx={{ fontSize: 20, mr: 1, color: '#f44336' }} />,
        nodes: [
            { type: 'end_terminate', label: 'Terminate Flow', color: '#f44336' },
            { type: 'end_success', label: 'Goal Reached', color: '#4caf50' },
            { type: 'end_fail', label: 'Failure / Exit', color: '#f44336' },
        ]
    }
]

export default function Sidebar() {
    const { simulation } = useWorkflowStore()
    
    const onDragStart = (event: DragEvent, nodeType: string, isTemplate: boolean = false) => {
        if (isTemplate) {
            event.dataTransfer.setData('application/reactflow-template', nodeType)
        } else {
            event.dataTransfer.setData('application/reactflow', nodeType)
        }
        event.dataTransfer.effectAllowed = 'move'
    }

    return (
        <Paper
            elevation={0}
            className="glass-panel"
            sx={{
                width: simulation.active ? 80 : 300,
                p: 0,
                height: '100%',
                borderRadius: 4,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                opacity: simulation.active ? 0.6 : 1,
                border: '1px solid rgba(255, 255, 255, 0.5)',
                '&:hover': {
                    opacity: 1,
                    width: simulation.active ? 300 : 300
                }
            }}
        >
            <Box sx={{ p: 2.5, minWidth: 300 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5, letterSpacing: -0.5 }}>
                    Journey Assets
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(0,0,0,0.5)', fontWeight: 500 }}>
                    Build your automation experience
                </Typography>
            </Box>

            <Divider sx={{ opacity: 0.1 }} />

            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 1, minWidth: 300 }}>
                {categories.map((category) => (
                    <Accordion 
                        key={category.title} 
                        defaultExpanded 
                        disableGutters 
                        sx={{ 
                            boxShadow: 'none', 
                            backgroundColor: 'transparent',
                            '&:before': { display: 'none' },
                            '&.Mui-expanded': { m: 0 }
                        }}
                    >
                        <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ fontSize: 18 }} />}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {category.icon}
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{category.title}</Typography>
                            </Box>
                        </AccordionSummary>
                        <AccordionDetails sx={{ pt: 0, pb: 1 }}>
                            {category.nodes ? (
                                <List dense disablePadding>
                                    {category.nodes.map((node) => (
                                        <ListItem key={node.type} disablePadding sx={{ mb: 1 }}>
                                            <Box
                                                draggable
                                                onDragStart={(e) => onDragStart(e, node.type)}
                                                sx={{
                                                    border: '1px solid rgba(0,0,0,0.05)',
                                                    borderLeft: `5px solid ${node.color}`,
                                                    borderRadius: 2,
                                                    padding: '10px 14px',
                                                    cursor: 'grab',
                                                    width: '100%',
                                                    backgroundColor: 'rgba(255,255,255,0.8)',
                                                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    '&:hover': {
                                                        backgroundColor: 'white',
                                                        borderColor: node.color,
                                                        transform: 'translateY(-2px)',
                                                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                                                    },
                                                    '&:active': {
                                                        cursor: 'grabbing',
                                                        transform: 'scale(0.98)'
                                                    }
                                                }}
                                            >
                                                <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                                                    {node.label}
                                                </Typography>
                                            </Box>
                                        </ListItem>
                                    ))}
                                </List>
                            ) : category.groups ? (
                                category.groups.map((group) => (
                                    <Box key={group.title} sx={{ mb: 2 }}>
                                        <Typography 
                                            variant="overline" 
                                            sx={{ 
                                                fontWeight: 800, 
                                                color: 'rgba(0,0,0,0.3)', 
                                                display: 'block',
                                                mb: 0.8,
                                                fontSize: '0.6rem',
                                                letterSpacing: 1.2,
                                                px: 0.5
                                            }}
                                        >
                                            {group.title}
                                        </Typography>
                                        <List dense disablePadding>
                                            {group.nodes.map((node) => (
                                                <ListItem key={node.type} disablePadding sx={{ mb: 1 }}>
                                                    <Box
                                                        draggable
                                                        onDragStart={(e) => onDragStart(e, node.type)}
                                                        sx={{
                                                            border: '1px solid rgba(0,0,0,0.05)',
                                                            borderLeft: `5px solid ${node.color}`,
                                                            borderRadius: 2,
                                                            padding: '10px 14px',
                                                            cursor: 'grab',
                                                            width: '100%',
                                                            backgroundColor: 'rgba(255,255,255,0.8)',
                                                            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                                            '&:hover': {
                                                                backgroundColor: 'white',
                                                                borderColor: node.color,
                                                                transform: 'translateY(-2px)',
                                                                boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                                                            }
                                                        }}
                                                    >
                                                        <Typography variant="body2" sx={{ fontWeight: 600, color: '#334155' }}>
                                                            {node.label}
                                                        </Typography>
                                                    </Box>
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Box>
                                ))
                            ) : null}
                        </AccordionDetails>
                    </Accordion>
                ))}
            </Box>
        </Paper>
    )
}
