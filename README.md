# Reminders

![Weekend Project](https://img.shields.io/badge/kind-weekend_project-blue) ![WIP](https://img.shields.io/badge/status-in_progress-yellow) 

As I moved away from the Apple walled garden, the reminders app is one of the things 
I missed the most. It is also an app that olds personal data that I'd rather control.  
I decided to try to rebuild it, initially as a web app, using simple JSON files as storage, 
and syncing between devices using syncthing (an approach that I'm already relying on and works very well!).

A large percentage of the code here is AI generated, after I set up the project manually. There is no data persistence yet, 
it is just using IndexedDB while I prototype.

<img width="3811" height="1890" alt="reminders" src="https://github.com/user-attachments/assets/312f5ce2-c799-4cef-972d-96b8fb3f58ce" />

## Usage

```sh
# 1. Install dependencies
bun i

# 2. Run the dev server
bun dev
```


