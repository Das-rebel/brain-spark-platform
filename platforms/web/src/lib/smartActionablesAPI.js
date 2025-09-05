import { supabase } from './supabase';
class SmartActionablesAPI {
    mapDatabaseToInterface(dbActionable) {
        return {
            id: dbActionable.id,
            user_id: dbActionable.user_id,
            title: dbActionable.title,
            description: dbActionable.description,
            action_type: dbActionable.action_type,
            priority: dbActionable.priority,
            status: dbActionable.status,
            confidence_score: dbActionable.confidence_score,
            source_content: dbActionable.source_content,
            created_at: dbActionable.created_at,
            updated_at: dbActionable.updated_at
        };
    }
    async createActionable(data) {
        try {
            const { data: actionable, error } = await supabase
                .from('smart_actionables')
                .insert({
                ...data,
                status: 'pending',
                confidence_score: 0.8 // Default confidence for manual creation
            })
                .select()
                .single();
            if (error) {
                throw new Error(`Failed to create actionable: ${error.message}`);
            }
            return this.mapDatabaseToInterface(actionable);
        }
        catch (error) {
            console.error('Error creating actionable:', error);
            throw error;
        }
    }
    async getUserActionables(userId) {
        try {
            const { data: actionables, error } = await supabase
                .from('smart_actionables')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false });
            if (error) {
                throw new Error(`Failed to fetch actionables: ${error.message}`);
            }
            return actionables.map(actionable => this.mapDatabaseToInterface(actionable));
        }
        catch (error) {
            console.error('Error fetching user actionables:', error);
            throw error;
        }
    }
    async getActionableById(id) {
        try {
            const { data: actionable, error } = await supabase
                .from('smart_actionables')
                .select('*')
                .eq('id', id)
                .single();
            if (error) {
                if (error.code === 'PGRST116') {
                    return null; // Not found
                }
                throw new Error(`Failed to fetch actionable: ${error.message}`);
            }
            return this.mapDatabaseToInterface(actionable);
        }
        catch (error) {
            console.error('Error fetching actionable by ID:', error);
            throw error;
        }
    }
    async updateActionable(id, updates) {
        try {
            const { data: actionable, error } = await supabase
                .from('smart_actionables')
                .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
                .eq('id', id)
                .select()
                .single();
            if (error) {
                throw new Error(`Failed to update actionable: ${error.message}`);
            }
            return this.mapDatabaseToInterface(actionable);
        }
        catch (error) {
            console.error('Error updating actionable:', error);
            throw error;
        }
    }
    async markCompleted(id) {
        try {
            const { error } = await supabase
                .from('smart_actionables')
                .update({
                status: 'completed',
                updated_at: new Date().toISOString()
            })
                .eq('id', id);
            if (error) {
                throw new Error(`Failed to mark actionable as completed: ${error.message}`);
            }
        }
        catch (error) {
            console.error('Error marking actionable as completed:', error);
            throw error;
        }
    }
    async markDismissed(id) {
        try {
            const { error } = await supabase
                .from('smart_actionables')
                .update({
                status: 'dismissed',
                updated_at: new Date().toISOString()
            })
                .eq('id', id);
            if (error) {
                throw new Error(`Failed to mark actionable as dismissed: ${error.message}`);
            }
        }
        catch (error) {
            console.error('Error marking actionable as dismissed:', error);
            throw error;
        }
    }
    async deleteActionable(id) {
        try {
            const { error } = await supabase
                .from('smart_actionables')
                .delete()
                .eq('id', id);
            if (error) {
                throw new Error(`Failed to delete actionable: ${error.message}`);
            }
        }
        catch (error) {
            console.error('Error deleting actionable:', error);
            throw error;
        }
    }
    async generateAIActionables(userId) {
        try {
            // This would integrate with your AI service
            // For now, we'll create some sample actionables
            const sampleActionables = [
                {
                    user_id: userId,
                    title: 'Create Learning Path',
                    description: 'Based on your recent content consumption, create a structured learning path to deepen your knowledge in key areas.',
                    action_type: 'learning_path',
                    priority: 'high',
                    source_content: 'Recent bookmarks and reading patterns'
                },
                {
                    user_id: userId,
                    title: 'Organize Content Collection',
                    description: 'Group related bookmarks and content into thematic collections for better organization and retrieval.',
                    action_type: 'content_organization',
                    priority: 'medium',
                    source_content: 'Your bookmark collection analysis'
                },
                {
                    user_id: userId,
                    title: 'Practice Active Recall',
                    description: 'Implement spaced repetition techniques to reinforce key concepts from your saved content.',
                    action_type: 'practice',
                    priority: 'medium',
                    source_content: 'Learning science best practices'
                }
            ];
            const createdActionables = [];
            for (const actionable of sampleActionables) {
                try {
                    const created = await this.createActionable(actionable);
                    createdActionables.push(created);
                }
                catch (error) {
                    console.error('Error creating sample actionable:', error);
                }
            }
            return createdActionables;
        }
        catch (error) {
            console.error('Error generating AI actionables:', error);
            throw error;
        }
    }
    async getActionablesByStatus(userId, status) {
        try {
            const { data: actionables, error } = await supabase
                .from('smart_actionables')
                .select('*')
                .eq('user_id', userId)
                .eq('status', status)
                .order('created_at', { ascending: false });
            if (error) {
                throw new Error(`Failed to fetch actionables by status: ${error.message}`);
            }
            return actionables.map(actionable => this.mapDatabaseToInterface(actionable));
        }
        catch (error) {
            console.error('Error fetching actionables by status:', error);
            throw error;
        }
    }
    async getActionablesByPriority(userId, priority) {
        try {
            const { data: actionables, error } = await supabase
                .from('smart_actionables')
                .select('*')
                .eq('user_id', userId)
                .eq('priority', priority)
                .order('created_at', { ascending: false });
            if (error) {
                throw new Error(`Failed to fetch actionables by priority: ${error.message}`);
            }
            return actionables.map(actionable => this.mapDatabaseToInterface(actionable));
        }
        catch (error) {
            console.error('Error fetching actionables by priority:', error);
            throw error;
        }
    }
}
// Export singleton instance
export const smartActionablesAPI = new SmartActionablesAPI();
// Export individual functions for convenience
export const { createActionable, getUserActionables, getActionableById, updateActionable, markCompleted, markDismissed, deleteActionable, generateAIActionables, getActionablesByStatus, getActionablesByPriority } = smartActionablesAPI;
