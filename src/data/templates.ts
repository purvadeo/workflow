import { Node, Edge } from "@xyflow/react"

export interface Template {
    id: string
    label: string
    description: string
    color: string
    nodes: Node[]
    edges: Edge[]
}

export const templates: Template[] = [
    {
        id: 'welcome_sequence',
        label: 'Welcome Email Sequence',
        description: 'Sends a series of emails to new subscribers.',
        color: '#4caf50',
        nodes: [
            {
                id: 'welcome_1',
                type: 'entry_trigger',
                position: { x: 0, y: 0 },
                data: { label: 'New Subscriber', description: 'Triggered when someone joins the list' }
            },
            {
                id: 'welcome_2',
                type: 'action_send_email',
                position: { x: 0, y: 150 },
                data: { label: 'Welcome Email', description: 'Introduce your brand' }
            },
            {
                id: 'welcome_3',
                type: 'flow_wait',
                position: { x: 0, y: 300 },
                data: { label: 'Wait 1 Day', waitTime: '1 day' }
            },
            {
                id: 'welcome_4',
                type: 'action_send_email',
                position: { x: 0, y: 450 },
                data: { label: 'Follow-up Tips', description: 'Share value-added content' }
            },
            {
                id: 'welcome_5',
                type: 'end_terminate',
                position: { x: 0, y: 600 },
                data: { label: 'Sequence Complete', description: 'Flow finished' }
            }
        ],
        edges: [
            { id: 'e_w1_w2', source: 'welcome_1', target: 'welcome_2', animated: true },
            { id: 'e_w2_w3', source: 'welcome_2', target: 'welcome_3', animated: true },
            { id: 'e_w3_w4', source: 'welcome_3', target: 'welcome_4', animated: true },
            { id: 'e_w4_w5', source: 'welcome_4', target: 'welcome_5', animated: true }
        ]
    },
    {
        id: 'abandoned_cart',
        label: 'Abandoned Cart Recovery',
        description: 'Re-engage users who left items in their cart.',
        color: '#fbc02d',
        nodes: [
            {
                id: 'cart_1',
                type: 'entry_trigger',
                position: { x: 0, y: 0 },
                data: { label: 'Cart Abandoned', description: 'User left without purchasing' }
            },
            {
                id: 'cart_2',
                type: 'flow_wait',
                position: { x: 0, y: 150 },
                data: { label: 'Wait 2 Hours', waitTime: '2 hours' }
            },
            {
                id: 'cart_3',
                type: 'action_send_email',
                position: { x: 0, y: 300 },
                data: { label: 'Reminder Email', description: 'Remind them of their items' }
            },
            {
                id: 'cart_4',
                type: 'flow_wait',
                position: { x: 0, y: 450 },
                data: { label: 'Wait 24 Hours', waitTime: '24 hours' }
            },
            {
                id: 'cart_5',
                type: 'action_send_email',
                position: { x: 0, y: 600 },
                data: { label: 'Discount Offer', description: 'Offer 10% off to finalize' }
            },
            {
                id: 'cart_6',
                type: 'end_terminate',
                position: { x: 0, y: 750 },
                data: { label: 'Recovery Attempt Finished', description: 'Maximum effort reached' }
            }
        ],
        edges: [
            { id: 'e_c1_c2', source: 'cart_1', target: 'cart_2', animated: true },
            { id: 'e_c2_c3', source: 'cart_2', target: 'cart_3', animated: true },
            { id: 'e_c3_c4', source: 'cart_3', target: 'cart_4', animated: true },
            { id: 'e_c4_c5', source: 'cart_4', target: 'cart_5', animated: true },
            { id: 'e_c5_c6', source: 'cart_5', target: 'cart_6', animated: true }
        ]
    },
    {
        id: 'lead_qualification',
        label: 'Lead Qualification',
        description: 'Route leads based on their interactions.',
        color: '#9c27b0',
        nodes: [
            {
                id: 'lead_1',
                type: 'entry_trigger',
                position: { x: 0, y: 0 },
                data: { label: 'Contact Form', description: 'Lead submitted interest' }
            },
            {
                id: 'lead_2',
                type: 'condition_if_else',
                position: { x: 0, y: 150 },
                data: { label: 'Is High Value?', variable: 'score', value: '100' }
            },
            {
                id: 'lead_3',
                type: 'action_add_to_list',
                position: { x: -150, y: 300 },
                data: { label: 'Priority Leads', listName: 'Sales Ready' }
            },
            {
                id: 'lead_4',
                type: 'action_add_to_list',
                position: { x: 150, y: 300 },
                data: { label: 'Marketing Leads', listName: 'Nurture' }
            },
            {
                id: 'lead_5',
                type: 'end_success',
                position: { x: -150, y: 450 },
                data: { label: 'Qualified', description: 'Sent to Sales' }
            },
            {
                id: 'lead_6',
                type: 'end_terminate',
                position: { x: 150, y: 450 },
                data: { label: 'Nurture Started', description: 'Entered marketing funnel' }
            }
        ],
        edges: [
            { id: 'e_l1_l2', source: 'lead_1', target: 'lead_2', animated: true },
            { id: 'e_l2_l3', source: 'lead_2', target: 'lead_3', sourceHandle: 'true', animated: true },
            { id: 'e_l2_l4', source: 'lead_2', target: 'lead_4', sourceHandle: 'false', animated: true },
            { id: 'e_l3_l5', source: 'lead_3', target: 'lead_5', animated: true },
            { id: 'e_l4_l6', source: 'lead_4', target: 'lead_6', animated: true }
        ]
    },
    {
        id: 'customer_loyalty',
        label: 'Retention & Loyalty',
        description: 'Reward customers after multiple purchases.',
        color: '#ff5722',
        nodes: [
            { id: 'ret_1', type: 'entry_trigger', position: { x: 0, y: 0 }, data: { label: 'Purchase Made', description: 'Customer bought something' } },
            { id: 'ret_2', type: 'condition_if_else', position: { x: 0, y: 150 }, data: { label: 'Is VIP?', variable: 'tier', value: 'platinum' } },
            { id: 'ret_3', type: 'action_send_email', position: { x: -150, y: 300 }, data: { label: 'VIP Reward', description: 'Send exclusive coupon' } },
            { id: 'ret_4', type: 'flow_wait', position: { x: 150, y: 300 }, data: { label: 'Wait 7 Days', waitTime: '7 days' } },
            { id: 'ret_5', type: 'action_send_email', position: { x: 150, y: 450 }, data: { label: 'Feedback Request', description: 'Ask for review' } },
            { id: 'ret_6', type: 'end_success', position: { x: -150, y: 450 }, data: { label: 'VIP Complete', description: 'Reward delivered' } },
            { id: 'ret_7', type: 'end_terminate', position: { x: 150, y: 600 }, data: { label: 'Feedback Loop End', description: 'Sequence finished' } }
        ],
        edges: [
            { id: 'e_r1_r2', source: 'ret_1', target: 'ret_2', animated: true },
            { id: 'e_r2_r3', source: 'ret_2', target: 'ret_3', sourceHandle: 'true', animated: true },
            { id: 'e_r2_r4', source: 'ret_2', target: 'ret_4', sourceHandle: 'false', animated: true },
            { id: 'e_r4_r5', source: 'ret_4', target: 'ret_5', animated: true },
            { id: 'e_r3_r6', source: 'ret_3', target: 'ret_6', animated: true },
            { id: 'e_r5_r7', source: 'ret_5', target: 'ret_7', animated: true }
        ]
    },
    {
        id: 'webinar_funnel',
        label: 'Webinar Funnel',
        description: 'Registration and reminder sequence for events.',
        color: '#3f51b5',
        nodes: [
            { id: 'web_1', type: 'entry_scheduled', position: { x: 0, y: 0 }, data: { label: 'Registration Open', description: 'Start campaign' } },
            { id: 'web_2', type: 'action_send_email', position: { x: 0, y: 150 }, data: { label: 'Invite Email', description: 'Send to main list' } },
            { id: 'web_3', type: 'trigger_link_click', position: { x: 0, y: 300 }, data: { label: 'Link Clicked', description: 'Registered for webinar' } },
            { id: 'web_4', type: 'flow_wait', position: { x: 0, y: 450 }, data: { label: 'Wait for Event', waitTime: '1 hour before' } },
            { id: 'web_5', type: 'action_send_email', position: { x: 0, y: 600 }, data: { label: 'Join Link', description: 'Final reminder' } },
            { id: 'web_6', type: 'end_success', position: { x: 0, y: 750 }, data: { label: 'Webinar Started', description: 'Funnel successful' } }
        ],
        edges: [
            { id: 'e_w1_w2', source: 'web_1', target: 'web_2', animated: true },
            { id: 'e_w2_w3', source: 'web_2', target: 'web_3', animated: true },
            { id: 'e_w3_w4', source: 'web_3', target: 'web_4', animated: true },
            { id: 'e_w4_w5', source: 'web_4', target: 'web_5', animated: true },
            { id: 'e_w5_w6', source: 'web_5', target: 'web_6', animated: true }
        ]
    },
    {
        id: 'subscription_renewal',
        label: 'Subscription Renewal',
        description: 'Auto-reminders before subscription expires.',
        color: '#009688',
        nodes: [
            { id: 'sub_1', type: 'entry_event', position: { x: 0, y: 0 }, data: { label: '30 Days Left', description: 'Subscription nearing end' } },
            { id: 'sub_2', type: 'action_send_email', position: { x: 0, y: 150 }, data: { label: 'Early Reminder', description: 'Encourage renewal' } },
            { id: 'sub_3', type: 'flow_wait', position: { x: 0, y: 300 }, data: { label: 'Wait 20 Days', waitTime: '20 days' } },
            { id: 'sub_4', type: 'condition_if_else', position: { x: 0, y: 450 }, data: { label: 'Still Active?', variable: 'status', value: 'active' } },
            { id: 'sub_5', type: 'action_send_email', position: { x: -150, y: 600 }, data: { label: 'Final Notice', description: 'Last chance to renew' } },
            { id: 'sub_6', type: 'end_success', position: { x: 150, y: 600 }, data: { label: 'Renewed', description: 'Goal reached' } },
            { id: 'sub_7', type: 'end_terminate', position: { x: -150, y: 750 }, data: { label: 'Subscription Ended', description: 'Access revoked' } }
        ],
        edges: [
            { id: 'e_s1_s2', source: 'sub_1', target: 'sub_2', animated: true },
            { id: 'e_s2_s3', source: 'sub_2', target: 'sub_3', animated: true },
            { id: 'e_s3_s4', source: 'sub_3', target: 'sub_4', animated: true },
            { id: 'e_s4_s5', source: 'sub_4', target: 'sub_5', sourceHandle: 'true', animated: true },
            { id: 'e_s4_s6', source: 'sub_4', target: 'sub_6', sourceHandle: 'false', animated: true },
            { id: 'e_s5_s7', source: 'sub_5', target: 'sub_7', animated: true }
        ]
    },
    {
        id: 'content_unlock',
        label: 'Content Gating',
        description: 'Unlock premium content after user action.',
        color: '#795548',
        nodes: [
            { id: 'unl_1', type: 'entry_trigger', position: { x: 0, y: 0 }, data: { label: 'Premium Page', description: 'User visited gate' } },
            { id: 'unl_2', type: 'trigger_form_fill', position: { x: 0, y: 150 }, data: { label: 'Access Form', description: 'User submitted data' } },
            { id: 'unl_3', type: 'action_update_score', position: { x: 0, y: 300 }, data: { label: 'Grant Access', scoreChange: 10 } },
            { id: 'unl_4', type: 'action_send_email', position: { x: 0, y: 450 }, data: { label: 'Content Link', description: 'Email exclusive resource' } },
            { id: 'unl_5', type: 'end_success', position: { x: 0, y: 600 }, data: { label: 'Premium Unlocked', description: 'Goal achieved' } }
        ],
        edges: [
            { id: 'e_u1_u2', source: 'unl_1', target: 'unl_2', animated: true },
            { id: 'e_u2_u3', source: 'unl_2', target: 'unl_3', animated: true },
            { id: 'e_u3_u4', source: 'unl_3', target: 'unl_4', animated: true },
            { id: 'e_u4_u5', source: 'unl_4', target: 'unl_5', animated: true }
        ]
    },
    {
        id: 'multi_channel_onboarding',
        label: 'Omni-channel Welcome',
        description: 'Mix of email and behavior tracking.',
        color: '#e91e63',
        nodes: [
            { id: 'omn_1', type: 'entry_manual', position: { x: 0, y: 0 }, data: { label: 'Manual Entry', description: 'New account created' } },
            { id: 'omn_2', type: 'action_send_email', position: { x: 0, y: 150 }, data: { label: 'Welcome Email', description: 'Introduction' } },
            { id: 'omn_3', type: 'flow_wait', position: { x: 0, y: 300 }, data: { label: 'Wait for Login', waitTime: '3 days' } },
            { id: 'omn_4', type: 'condition_if_else', position: { x: 0, y: 450 }, data: { label: 'Has Logged In?', variable: 'lastLogin', value: 'today' } },
            { id: 'omn_5', type: 'end_success', position: { x: -150, y: 600 }, data: { label: 'Active User', description: 'Successfully onboarded' } },
            { id: 'omn_6', type: 'action_send_email', position: { x: 150, y: 600 }, data: { label: 'Nudge Email', description: 'Help getting started' } },
            { id: 'omn_7', type: 'end_terminate', position: { x: 150, y: 750 }, data: { label: 'Onboarding Ended', description: 'Sequence complete' } }
        ],
        edges: [
            { id: 'e_o1_o2', source: 'omn_1', target: 'omn_2', animated: true },
            { id: 'e_o2_o3', source: 'omn_2', target: 'omn_3', animated: true },
            { id: 'e_o3_o4', source: 'omn_3', target: 'omn_4', animated: true },
            { id: 'e_o4_o5', source: 'omn_4', target: 'omn_5', sourceHandle: 'true', animated: true },
            { id: 'e_o4_o6', source: 'omn_4', target: 'omn_6', sourceHandle: 'false', animated: true },
            { id: 'e_o6_o7', source: 'omn_6', target: 'omn_7', animated: true }
        ]
    }
]
