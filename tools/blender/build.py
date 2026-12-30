"""python build.py <glb dir> <portrait dir> <hero ids...>"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import importlib,parts
NS={}
for m in('heroes','heroes2','heroes3','heroes4','heroes5','world','land'):
    try: NS.update(vars(importlib.import_module(m)))
    except ModuleNotFoundError as e:
        if m not in str(e): raise
if __name__=='__main__': parts.build(NS,sys.argv)
