export class ShadowBrain {
  private history: { role: string, content: string }[] = [];
  
  clear() {
    this.history = [];
  }
  
  addMessage(role: string, content: string) {
    this.history.push({ role, content });
  }
  
  getContext() {
    return {
      profile: "User",
      summary: "",
      recent: this.history
    };
  }
}
